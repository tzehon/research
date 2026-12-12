import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { root, urls } from './config.ts';

export function chromeServer(profile: string, evidence: string) {
  return {
    command: process.execPath,
    args: [
      path.join(root, 'node_modules/chrome-devtools-mcp/build/src/bin/chrome-devtools-mcp.js'),
      '--headless',
      `--user-data-dir=${profile}`,
      `--workspace=${evidence}`,
      '--no-usage-statistics',
      '--no-performance-crux',
      '--redact-network-headers',
      ...[urls.app, urls.grafana, urls.candidate].map((url) => `--allowed-url-pattern=${url}/*`),
    ],
    env: { CHROME_DEVTOOLS_MCP_NO_UPDATE_CHECKS: '1' },
  };
}

// The MCP handshake alone succeeds even when policy prevents launching Chrome.
// list_pages exercises the debugging connection without visiting any website.
export async function probeChrome() {
  const dir = await mkdtemp(path.join(tmpdir(), 'perf-agent-chrome-'));
  const client = new Client({ name: 'perf-agent-preflight', version: '1' });
  const transport = new StdioClientTransport({
    ...chromeServer(path.join(dir, 'profile'), dir),
    stderr: 'ignore',
  });
  const signal = AbortSignal.timeout(12000);
  try {
    await client.connect(transport, { signal });
    const result = await client.callTool({ name: 'list_pages', arguments: {} }, undefined, {
      signal,
    });
    return !result.isError;
  } finally {
    try {
      await client.close();
    } finally {
      await rm(dir, { recursive: true, force: true, maxRetries: 3 });
    }
  }
}
