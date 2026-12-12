import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { root, schema } from '../src/config.ts';
import { preflight } from '../src/preflight.ts';

test('telemetry-only preflight never probes Chrome but retains other prerequisites', async () => {
  const cfg = schema.parse({
    ...JSON.parse(readFileSync(path.join(root, 'config/demo.json'), 'utf8')),
    investigationMode: 'telemetry-only',
  });
  const calls: string[] = [];
  const dependencies = {
    existsSync: () => {
      throw new Error('Chrome must not be probed');
    },
    run: async (command: string, args: string[]) => {
      calls.push([command, ...args].join(' '));
      return command === 'codex' ? 'codex-cli 0.155.1' : '';
    },
  };
  await preflight(cfg, dependencies);
  assert.deepEqual(calls, [
    'codex --version',
    'codex login status',
    'git --version',
    `docker --context ${cfg.dockerContext} info --format {{.OperatingSystem}}`,
    `docker --context ${cfg.dockerContext} compose version`,
  ]);
  await assert.rejects(
    preflight(cfg, {
      ...dependencies,
      run: async () => {
        throw new Error('Codex unavailable');
      },
    }),
    /Codex unavailable/
  );
  await assert.rejects(
    preflight(
      { ...cfg, investigationMode: 'browser' },
      { ...dependencies, existsSync: () => false }
    ),
    /Install Google Chrome.*telemetry-only/
  );
  await assert.rejects(
    preflight(
      { ...cfg, investigationMode: 'browser' },
      {
        ...dependencies,
        existsSync: () => true,
        run: async (command, args) =>
          command.includes('Google Chrome')
            ? 'Google Chrome 148.0'
            : dependencies.run(command, args),
      }
    ),
    /Chrome 149/
  );
});

test('auto checks managed policy and actual Chrome connectivity before selecting a mode', async () => {
  const cfg = schema.parse(JSON.parse(readFileSync(path.join(root, 'config/demo.json'), 'utf8')));
  let chrome = 'Google Chrome 149.0';
  let policy = '';
  let probes = 0;
  const dependencies = {
    existsSync: () => true,
    run: async (command: string) => {
      if (command === 'codex') return 'codex-cli 0.155.1';
      if (command === '/usr/bin/defaults') {
        if (!policy) throw new Error('No managed preference');
        return policy;
      }
      if (command.includes('Google Chrome')) return chrome;
      return '';
    },
    probeChrome: async () => {
      probes++;
      return true;
    },
  };
  const missing = await preflight(cfg, { ...dependencies, existsSync: () => false });
  assert.equal(missing.mode, 'telemetry-only');
  assert.match(missing.fallbackReason!, /Chrome/);
  policy = '0';
  const managed = await preflight(cfg, dependencies);
  assert.equal(managed.mode, 'telemetry-only');
  assert.match(managed.fallbackReason!, /policy/);
  policy = '';
  chrome = 'Google Chrome 148.9';
  assert.equal((await preflight(cfg, dependencies)).mode, 'telemetry-only');
  assert.equal(probes, 0);
  chrome = 'Google Chrome 149.0';
  assert.deepEqual(await preflight(cfg, dependencies), { mode: 'browser' });
  assert.equal(probes, 1);

  for (const probeChrome of [
    async () => false,
    async () => {
      throw new Error('timeout');
    },
  ]) {
    const unavailable = await preflight(cfg, { ...dependencies, probeChrome });
    assert.equal(unavailable.mode, 'telemetry-only');
    assert.match(unavailable.fallbackReason!, /DevTools MCP/);
    await assert.rejects(
      preflight({ ...cfg, investigationMode: 'browser' }, { ...dependencies, probeChrome }),
      /DevTools MCP.*telemetry-only/
    );
  }
  await assert.rejects(
    preflight(cfg, {
      ...dependencies,
      run: async (command) => {
        if (command === 'docker') throw new Error('Docker failed');
        return dependencies.run(command);
      },
    }),
    /Docker failed/
  );
});
