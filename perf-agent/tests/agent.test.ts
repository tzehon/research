import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AgentSession, agentConfig } from '../src/agent.ts';
import { requireInvestigationEvidence } from '../src/evidence.ts';
import { root, schema } from '../src/config.ts';
import { Store, type Incident } from '../src/state.ts';

const startupFailed = {
  method: 'mcpServer/startupStatus/updated',
  params: { name: 'chrome', status: 'failed' },
};
const toolFailure = (tool: string, message: string) => ({
  method: 'item/completed',
  params: {
    item: { type: 'mcpToolCall', server: 'chrome', tool, status: 'failed', error: { message } },
  },
});

const scenarios: {
  name: string;
  mode: 'browser' | 'telemetry-only' | 'auto';
  event?: object;
  fallback?: boolean;
  preflightReason?: string;
}[] = [
  { name: 'strict browser', mode: 'browser', event: startupFailed },
  { name: 'explicit telemetry', mode: 'telemetry-only' },
  {
    name: 'auto, policy detected at preflight',
    mode: 'auto',
    preflightReason: 'Chrome blocked by policy.',
    fallback: true,
  },
  { name: 'auto, server failed', mode: 'auto', event: startupFailed, fallback: true },
  {
    name: 'auto, cannot connect',
    mode: 'auto',
    event: toolFailure('list_pages', 'Timeout'),
    fallback: true,
  },
  {
    name: 'auto, policy at navigation',
    mode: 'auto',
    event: toolFailure('new_page', 'Remote debugging disabled'),
    fallback: true,
  },
  {
    name: 'auto, browser closed',
    mode: 'auto',
    event: toolFailure('new_page', 'Protocol error (Browser.getVersion): Target closed'),
    fallback: true,
  },
  { name: 'auto, interaction error', mode: 'auto', event: toolFailure('click', 'Element missing') },
];
for (const { name, mode, event, fallback, preflightReason } of scenarios)
  test(`${name}: investigation and resumed fixing use the selected tools without a token cap`, async (t) => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'perf-agent-'));
    const store = new Store(path.join(dir, 'state.db'));
    const previousPath = process.env.PATH;
    t.after(() => {
      process.env.PATH = previousPath;
      store.close();
      rmSync(dir, { recursive: true, force: true });
    });
    // Exercise the real session and JSONL transport with a deterministic local server.
    writeFileSync(
      path.join(dir, 'codex'),
      `#!/usr/bin/env node
const { createInterface } = require('node:readline');
const { appendFileSync } = require('node:fs');
const send = (message) => process.stdout.write(JSON.stringify(message) + '\\n');
createInterface({ input: process.stdin }).on('line', (line) => {
  const message = JSON.parse(line);
  appendFileSync('requests.jsonl', JSON.stringify(message) + '\\n');
  if (message.id === undefined) return;
  send({ id: message.id, result: message.method === 'thread/start' ? { thread: { id: 'thread' } } : {} });
  if (message.method !== 'turn/start') return;
  send({ method: 'turn/started', params: { turn: { id: 'turn' } } });
  if (${Boolean(event)}) send(${JSON.stringify(event)});
  for (const tool of ['metrics_query', 'logs_query', 'traces_search', 'trace_get'])
    send({method: 'item/completed', params: {item:{type:'mcpToolCall',server:'observability',tool,status:'completed'}}});
  send({ method: 'thread/tokenUsage/updated', params: { tokenUsage: { total: { totalTokens: 5000000 } } } });
  send({ method: 'item/completed', params: { item: { type: 'agentMessage', text: JSON.stringify({
    status: 'ready', diagnosis: 'Observed repeated inventory requests', evidence: ['trace'], changes: [], uncertainties: []
  }) } } });
  send({ method: 'turn/completed', params: { turn: { id: 'turn', status: 'completed' } } });
});
`,
      { mode: 0o700 }
    );
    process.env.PATH = `${dir}${path.delimiter}${previousPath}`;
    const cfg = schema.parse({
      ...JSON.parse(readFileSync(path.join(root, 'config/demo.json'), 'utf8')),
      // Old local overrides must not reinstate the removed cap.
      tokenBudget: 1,
      investigationMode: mode,
      ...(mode === 'browser' && { model: 'test-model', effort: 'high', serviceTier: 'priority' }),
    });
    const incident: Incident = {
      id: 'high-usage',
      deployment: 'test',
      phase: 'Investigating',
      created: Date.now(),
      revision: 'test',
      attempts: 0,
      tokens: 0,
      deadline: Date.now() + 10000,
      worktree: dir,
    };
    store.create(incident);
    assert.equal('chrome' in agentConfig(incident).mcp_servers, true);
    const startWithChrome = mode !== 'telemetry-only' && !preflightReason;
    const session = new AgentSession(store, cfg, {
      mode: startWithChrome ? 'browser' : 'telemetry-only',
      fallbackReason: preflightReason,
    });
    const cancel = t.mock.method(session, 'cancel', async () => {});
    const result = await session.run(incident, 'Investigating', new AbortController().signal);
    assert.equal(result.status, 'ready');
    const used = store.get<string[]>(`tools:${incident.id}`, []);
    const check = () => requireInvestigationEvidence(used, [], incident.investigationMode);
    if (fallback || mode === 'telemetry-only') assert.doesNotThrow(check);
    else assert.throws(check, /browser/);
    assert.throws(
      () => requireInvestigationEvidence(used.slice(0, 3), [], incident.investigationMode),
      /metrics/
    );
    await session.run(incident, 'Fixing', new AbortController().signal);
    const requests = readFileSync(path.join(dir, 'requests.jsonl'), 'utf8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line));
    const threads = requests.filter((request) =>
      ['thread/start', 'thread/resume'].includes(request.method)
    );
    assert.deepEqual(
      threads.map((request) => request.method),
      ['thread/start', 'thread/resume']
    );
    const turns = requests.filter((request) => request.method === 'turn/start');
    assert.equal(turns.length, 2);
    for (const { params } of turns) {
      assert.equal(params.effort, mode === 'browser' ? 'high' : undefined);
      assert.equal(params.serviceTierForTurn, mode === 'browser' ? 'priority' : undefined);
    }
    for (const [idx, request] of threads.entries()) {
      const browser = startWithChrome && (!idx || !fallback);
      assert.equal(request.params.model, mode === 'browser' ? 'test-model' : null);
      assert.deepEqual(
        Object.keys(request.params.config.mcp_servers).sort(),
        browser ? ['chrome', 'observability'] : ['observability']
      );
      assert.equal(request.params.config.mcp_servers.observability.required, true);
      if (browser)
        assert.equal(request.params.config.mcp_servers.chrome.required, mode === 'browser');
      else assert.match(request.params.developerInstructions, /Do not launch a browser/);
    }
    const prompt = requests.find((request) => request.method === 'turn/start').params.input[0].text;
    if (!startWithChrome) {
      assert.match(prompt, /telemetry-only mode/);
      assert.doesNotMatch(prompt, /Use Chrome DevTools MCP/);
    } else assert.match(prompt, /use Chrome DevTools MCP/i);
    assert.equal(
      store.incident(incident.id).investigationMode,
      startWithChrome && !fallback ? 'browser' : 'telemetry-only'
    );
    assert.equal(!!store.incident(incident.id).fallbackReason, !!fallback);
    assert.equal(store.events().filter((e) => e.kind === 'fallback').length, fallback ? 1 : 0);
    assert.equal(store.incident(incident.id).tokens, 5000000);
    assert.equal(cancel.mock.callCount(), 0);
    assert.ok(store.events().some((event) => event.data.method === 'thread/tokenUsage/updated'));
  });
