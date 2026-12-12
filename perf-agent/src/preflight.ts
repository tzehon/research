import { existsSync } from 'node:fs';
import type { Config, InvestigationPlan } from './config.ts';
import { run } from './system.ts';
import { requireCodexVersion } from './codex-version.ts';
import { probeChrome } from './chrome.ts';

type Checks = { run: typeof run; existsSync: typeof existsSync; probeChrome?: typeof probeChrome };

async function browserProblem({ run, existsSync, probeChrome: probe = probeChrome }: Checks) {
  const app = '/Applications/Google Chrome.app';
  if (!existsSync(app)) return 'Install Google Chrome in /Applications for browser evidence.';
  // Managed preferences can rule Chrome out early. A missing preference is normal.
  const allowed = await run(
    '/usr/bin/defaults',
    ['read', 'com.google.Chrome', 'RemoteDebuggingAllowed'],
    undefined,
    2000
  ).catch(() => '');
  if (/^(0|false|no)$/i.test(allowed.trim()))
    return 'Chrome remote debugging is disabled by policy.';
  const version = await run(
    `${app}/Contents/MacOS/Google Chrome`,
    ['--version'],
    undefined,
    5000
  ).catch(() => '');
  if (Number(version.match(/Chrome (\d+)/)?.[1] || 0) < 149)
    return 'Chrome 149+ is required for the local browser URL allowlist.';
  if (!(await probe().catch(() => false)))
    return 'Chrome DevTools MCP could not open a debugging session.';
}

export async function preflight(
  c: Config,
  dependencies: Checks = { run, existsSync }
): Promise<InvestigationPlan> {
  const { run } = dependencies;
  if (Number(process.versions.node.split('.')[0]) < 24)
    throw new Error('Node 24+ is required (node:sqlite).');
  const version = await run('codex', ['--version']);
  requireCodexVersion(version);
  await run('codex', ['login', 'status']);
  await run('git', ['--version']);
  await run('docker', ['--context', c.dockerContext, 'info', '--format', '{{.OperatingSystem}}']);
  await run('docker', ['--context', c.dockerContext, 'compose', 'version']);
  if (c.targetRemote) await run('gh', ['auth', 'status']);
  return selectInvestigation(c, dependencies);
}

export async function selectInvestigation(
  c: Config,
  dependencies: Checks = { run, existsSync }
): Promise<InvestigationPlan> {
  if (c.investigationMode === 'telemetry-only') return { mode: 'telemetry-only' };
  const problem = await browserProblem(dependencies);
  if (!problem) return { mode: 'browser' };
  if (c.investigationMode === 'browser')
    throw new Error(
      `${problem} Set investigationMode to auto or telemetry-only in config/local.json.`
    );
  return { mode: 'telemetry-only', fallbackReason: problem };
}
