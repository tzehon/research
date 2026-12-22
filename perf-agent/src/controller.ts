import http from 'node:http';
import path from 'node:path';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  copyFileSync,
  statSync,
  lstatSync,
} from 'node:fs';
import { Store, type Incident } from './state.ts';
import {
  config,
  schema,
  settingsSchema,
  local,
  root,
  urls,
  type Config,
  type InvestigationPlan,
} from './config.ts';
import { sample, jsonFetch, queries, type Sample } from './metrics.ts';
import { evaluate, type AlertState } from './monitor.ts';
import { Applications, Traffic, git, repo, compose } from './system.ts';
import { selectInvestigation } from './preflight.ts';
import { AgentSession } from './agent.ts';
import { benchmark } from './benchmark.ts';
import { publish } from './publish.ts';
import { requireInvestigationEvidence } from './evidence.ts';
import { listModels, validateSelection, type ModelOption } from './models.ts';
export class Controller {
  private catalog?: Promise<ModelOption[]>;
  models() {
    return (this.catalog ??= listModels().catch((error) => {
      this.catalog = undefined;
      throw error;
    }));
  }
  store = new Store(path.join(local, 'state.sqlite'));
  resultsDirectory = path.join(local, 'results');
  cfg: Config;
  apps = new Applications();
  traffic = new Traffic();
  agent: AgentSession;
  abort?: AbortController;
  workflow?: Promise<void>;
  busy = false;
  closing = false;
  tickBusy = false;
  timer?: NodeJS.Timeout;
  server?: http.Server;
  token = randomUUID();
  onStop = async () => {};
  constructor(
    startupConfig: Config,
    public investigation: InvestigationPlan
  ) {
    this.cfg = schema.parse({ ...startupConfig, ...this.store.get('settings', {}) });
    this.agent = new AgentSession(this.store, this.cfg, investigation);
    for (const i of this.store.all()) {
      if (['Investigating', 'Fixing', 'Validating'].includes(i.phase)) {
        this.store.set(`resume:${i.id}`, i.phase);
        i.phase = 'Blocked';
        i.error =
          'Controller restarted. Partial evidence preserved; Retry resumes this incident and Codex thread.';
        this.store.save(i);
      }
    }
  }
  async start() {
    const saved = this.store.get<any>('deployment', null);
    await this.deploy(saved?.revision || (await git(['rev-parse', 'demo-healthy'])));
    this.server = http.createServer((req, res) => void this.handle(req, res));
    await new Promise<void>((resolve, reject) => {
      this.server!.once('error', reject);
      this.server!.listen(4310, '127.0.0.1', resolve);
    });
    this.timer = setInterval(() => void this.tick(), this.cfg.pollSeconds * 1000);
    await this.tick();
  }
  async deploy(revision: string, change?: 'regression' | 'candidate') {
    const deployment = await this.apps.launch('storefront', revision);
    this.store.set('deployment', deployment);
    this.store.event(null, 'deployment', { ...deployment, change });
    this.store.set('sample', null);
    return deployment;
  }
  state() {
    return {
      runId: this.store.get('runId', ''),
      config: this.cfg,
      investigation: this.investigation,
      urls,
      deployment: this.store.get('deployment', null),
      sample: this.store.get('sample', null),
      history: this.store.get('history', []),
      incidents: this.store.all(),
      status: this.store.all().find((i) => !i.recovered)?.phase || 'Watching',
      traffic: {
        active: this.traffic.active,
        sent: this.traffic.sent,
        errors: this.traffic.errors,
        skipped: this.traffic.skipped,
      },
      busy: this.busy,
      workflowActive: !!this.workflow,
    };
  }
  saveRun(name: unknown) {
    if (this.workflow || this.busy || this.closing)
      throw new Error('Wait for the current workflow or control to finish before saving');
    if (!this.store.all().length) throw new Error('Run an investigation before saving');
    if (typeof name !== 'string' || !name.trim() || name.trim().length > 100)
      throw new Error('Enter a run name between 1 and 100 characters');
    const id = randomUUID();
    const state = this.state();
    const evidenceDirectories: Record<string, string> = {};
    let events = JSON.stringify(this.store.allEvents());
    for (const incident of state.incidents) {
      const source = path.join(this.resultsDirectory, incident.id);
      const directory = `saved-${id}-${incident.id}`;
      const destination = path.join(this.resultsDirectory, directory);
      mkdirSync(destination, { recursive: true });
      if (existsSync(source))
        for (const file of readdirSync(source))
          if (lstatSync(path.join(source, file)).isFile())
            copyFileSync(path.join(source, file), path.join(destination, file));
      evidenceDirectories[incident.id] = directory;
      events = events.replaceAll(`/evidence/${incident.id}/`, `/evidence/${directory}/`);
    }
    const run = {
      id,
      name: name.trim(),
      savedAt: Date.now(),
      status: state.status,
      state: { ...state, evidenceDirectories },
      events: JSON.parse(events),
    };
    this.store.saveRun(run);
    return { id: run.id, name: run.name, savedAt: run.savedAt, status: run.status };
  }
  deleteSavedRun(id: string) {
    const run = this.store.savedRun(id);
    if (!run) return false;
    const directories = Object.entries(run.state.evidenceDirectories ?? {}).map(
      ([incident, directory]) => {
        if (directory !== `saved-${id}-${incident}` || !/^[\w.-]+$/.test(directory))
          throw new Error('Invalid saved evidence directory');
        return path.join(this.resultsDirectory, directory);
      }
    );
    // Keep the record until cleanup succeeds so a failed deletion can be retried.
    for (const directory of directories) rmSync(directory, { recursive: true, force: true });
    this.store.deleteSavedRun(id);
    return true;
  }
  async tick() {
    if (this.closing || this.tickBusy || this.busy) return;
    this.tickBusy = true;
    try {
      const d = this.store.get<any>('deployment', null);
      if (!d) return;
      const m = await sample(d.deployment, this.cfg);
      if (this.closing || this.store.get<any>('deployment', null)?.deployment !== d.deployment)
        return;
      this.store.set('sample', m);
      const history = this.store.get<Sample[]>('history', []);
      history.push(m);
      this.store.set('history', history.slice(-400));
      const result = evaluate(
        this.store.get<AlertState>('alert', { latched: false, cooldownUntil: 0 }),
        m,
        this.cfg
      );
      this.store.set('alert', result.state);
      if (result.action === 'incident') {
        const i: Incident = {
          id: randomUUID(),
          phase: 'Investigating',
          created: Date.now(),
          revision: d.revision,
          deployment: d.deployment,
          attempts: 0,
          tokens: 0,
          deadline: Date.now() + this.cfg.budgetSeconds * 1000,
        };
        if (this.store.create(i)) {
          this.store.set(`symptom:${i.id}`, {
            metric: m,
            thresholdMs: this.cfg.thresholdMs,
            sustainSeconds: this.cfg.sustainSeconds,
          });
          this.store.event(i.id, 'incident', { message: 'Sustained breach confirmed', metric: m });
          this.launch(i);
        }
      }
      if (result.action === 'recovered') {
        const i = this.store.all().find((x) => x.deployed && !x.recovered);
        if (i && d.revision === i.candidateRevision) {
          i.recovered = true;
          this.store.save(i);
          this.store.event(i.id, 'recovery', {
            message: 'Fresh deployed-app measurements confirm local recovery',
            metric: m,
          });
        }
      }
    } catch (e) {
      this.store.event(null, 'error', { message: String(e) });
    } finally {
      this.tickBusy = false;
    }
  }
  launch(i: Incident) {
    if (this.workflow) throw new Error('An investigation is already running');
    this.abort = new AbortController();
    this.workflow = this.investigate(i, this.abort.signal).finally(() => {
      this.workflow = undefined;
    });
  }
  async investigate(i: Incident, signal: AbortSignal) {
    let resume = i.phase;
    try {
      if (i.attempts >= this.cfg.maxAttempts)
        throw new Error('Maximum investigation attempts reached');
      if (Date.now() > i.deadline) throw new Error('Investigation time budget exhausted');
      i.attempts++;
      this.store.save(i);
      mkdirSync(path.join(local, 'results', i.id), { recursive: true });
      if (!i.worktree) {
        i.worktree = path.join(local, 'worktrees', i.id);
        i.branch = `codex/perf-${i.id.slice(0, 8)}`;
        this.store.save(i);
        await git(['worktree', 'add', '-b', i.branch, i.worktree, i.revision]);
      }
      if (i.phase === 'Investigating') {
        resume = 'Investigating';
        const diagnosis = await this.agent.run(i, 'Investigating', signal);
        const used = this.store.get<string[]>(`tools:${i.id}`, []);
        const visited = this.store.get<string[]>(`browserUrls:${i.id}`, []);
        requireInvestigationEvidence(used, visited, i.investigationMode);
        i.diagnosis = diagnosis.diagnosis;
        i.outcome = diagnosis;
        i.phase = 'Fixing';
        this.store.save(i);
        this.store.event(i.id, 'phase', { phase: i.phase });
      }
      if (i.phase === 'Fixing') {
        resume = 'Fixing';
        const fix = await this.agent.run(i, 'Fixing', signal);
        i.outcome = fix;
        i.diagnosis = fix.diagnosis;
        signal.throwIfAborted();
        i.phase = 'Validating';
        this.store.save(i);
      }
      if (i.phase === 'Validating') {
        resume = 'Validating';
        this.store.event(i.id, 'phase', { phase: i.phase });
        signal.throwIfAborted();
        // Only application code may differ. Compare against affected commit, including staged edits.
        const changed = (await git(['diff', '--name-only', i.revision], i.worktree))
          .split('\n')
          .filter(Boolean);
        const untracked = (await git(['ls-files', '--others', '--exclude-standard'], i.worktree))
          .split('\n')
          .filter(Boolean);
        if (!changed.length || changed.some((f) => f !== 'src/search.mjs') || untracked.length)
          throw new Error(
            'Candidate must change only src/search.mjs; no test, telemetry, dependency or untracked changes allowed'
          );
        if (lstatSync(path.join(i.worktree, 'src/search.mjs')).isSymbolicLink())
          throw new Error('Application source cannot be a symlink');
        i.diff = await git(['diff', i.revision, '--', 'src/search.mjs'], i.worktree);
        await git(['add', 'src/search.mjs'], i.worktree);
        if (await git(['diff', '--cached', '--name-only'], i.worktree))
          await git(['commit', '-m', 'Improve catalog query performance'], i.worktree);
        i.candidateRevision = await git(['rev-parse', 'HEAD'], i.worktree);
        this.store.save(i);
        await this.apps.launch('baseline', i.revision);
        await this.apps.launch('candidate', i.candidateRevision);
        signal.throwIfAborted();
        i.validation = await benchmark(urls.baseline, urls.candidate, this.cfg, signal, (message) =>
          this.store.event(i.id, 'validation', { message })
        );
        writeFileSync(
          path.join(local, 'results', i.id, 'benchmark.json'),
          JSON.stringify(i.validation, null, 2)
        );
        if (!i.validation.passed) throw new Error(`Validation blocked: ${i.validation.reason}`);
        i.phase = 'PR Ready';
        i.error = undefined;
        this.store.save(i);
      }
      signal.throwIfAborted();
      try {
        Object.assign(i, await publish(i, this.cfg));
      } catch (e) {
        i.publishing = 'blocked';
        i.error = `Publishing failed; local validation remains passed: ${String(e)}`;
      }
      this.store.save(i);
      this.store.event(i.id, 'phase', { phase: i.phase, publishing: i.publishing });
    } catch (e) {
      this.store.set(`resume:${i.id}`, resume);
      i.phase = 'Blocked';
      i.error = String(e);
      this.store.save(i);
      this.store.event(i.id, 'blocked', { message: i.error });
    } finally {
      await this.apps.stop('baseline');
      if (i.worktree) {
        const source = path.join(i.worktree, 'evidence');
        if (existsSync(source))
          for (const name of readdirSync(source)) {
            if (
              /^[\w.-]+\.(png|jpg|jpeg|webp|json|json\.gz)$/.test(name) &&
              lstatSync(path.join(source, name)).isFile()
            )
              copyFileSync(path.join(source, name), path.join(local, 'results', i.id, name));
          }
      }
      this.store.event(i.id, 'evidence', {
        files: readdirSync(path.join(local, 'results', i.id)).map((name) => ({
          name,
          url: `/evidence/${i.id}/${name}`,
        })),
      });
    }
  }
  async action(name: string, body: any = {}) {
    if (name === 'cancel') {
      this.abort?.abort();
      await this.agent.cancel();
      await this.workflow;
      return;
    }
    if (this.busy) throw new Error('A demo control is already running');
    this.busy = true;
    try {
      switch (name) {
        case 'traffic-start':
          this.traffic.start(this.cfg.trafficRps);
          break;
        case 'traffic-stop':
          await this.traffic.stop();
          break;
        case 'regression':
          if (this.workflow || this.store.all().some((i) => !i.recovered))
            throw new Error('Reset the current incident before deploying another regression');
          await this.deploy(await git(['rev-parse', 'demo-regression']), 'regression');
          break;
        case 'candidate': {
          if (this.workflow) throw new Error('Wait for validation to finish');
          const i = this.store.incident(body.id);
          if (i.phase !== 'PR Ready' || !i.validation?.passed || !i.candidateRevision)
            throw new Error('Candidate is not independently validated');
          await this.deploy(i.candidateRevision, 'candidate');
          i.deployed = true;
          this.store.save(i);
          break;
        }
        case 'retry': {
          if (this.workflow) throw new Error('Investigation still active');
          const i = this.store.incident(body.id);
          if (i.phase !== 'Blocked') throw new Error('Only blocked incidents can retry');
          i.phase = this.store.get(`resume:${i.id}`, 'Investigating');
          i.error = undefined;
          this.store.save(i);
          this.launch(i);
          break;
        }
        case 'publish': {
          if (this.workflow) throw new Error('Wait for the current workflow to finish publishing');
          const i = this.store.incident(body.id);
          Object.assign(i, await publish(i, this.cfg));
          i.error = undefined;
          this.store.save(i);
          break;
        }
        case 'settings': {
          const patch = settingsSchema.parse(body);
          const next = schema.parse({ ...this.cfg, ...patch });
          if ('model' in patch || 'effort' in patch || 'serviceTier' in patch)
            validateSelection(next, await this.models());
          if (this.workflow || this.store.all().some((i) => !i.recovered))
            throw new Error('Settings are locked during an incident');
          this.store.set('settings', { ...this.store.get('settings', {}), ...patch });
          this.cfg = next;
          this.agent.cfg = next;
          if ('thresholdMs' in patch) this.store.set('alert', { latched: false, cooldownUntil: 0 });
          break;
        }
        case 'reset':
          await this.reset();
          break;
        default:
          throw new Error('Unknown control');
      }
    } finally {
      this.busy = false;
    }
  }
  async reset(dependencies = { config, selectInvestigation, compose, git }) {
    const next = dependencies.config();
    this.abort?.abort();
    await this.agent.cancel();
    await this.workflow;
    // Chrome availability can change between runs even when the settings stay the same.
    const plan = await dependencies.selectInvestigation(next);
    await this.traffic.stop();
    await this.apps.stop('candidate');
    await this.apps.stop('storefront');
    await dependencies.compose(this.cfg, [
      'exec',
      '-T',
      'db',
      'psql',
      '-U',
      'demo',
      '-d',
      'storefront',
      '-v',
      'ON_ERROR_STOP=1',
      '-f',
      '/demo-fixtures/data.sql',
    ]);
    this.traffic = new Traffic();
    const archive = path.join(this.resultsDirectory, `state-${Date.now()}.sqlite`);
    this.store.db.exec(`VACUUM INTO '${archive.replaceAll("'", "''")}'`);
    this.store.reset();
    this.cfg = next;
    this.investigation = plan;
    this.agent = new AgentSession(this.store, next, plan);
    await this.deploy(await dependencies.git(['rev-parse', 'demo-healthy']));
  }
  authenticated(req: http.IncomingMessage) {
    const token =
      req.headers.authorization?.replace(/^Bearer /, '') ||
      req.headers.cookie
        ?.split('; ')
        .find((c) => c.startsWith('perf_session='))
        ?.slice(13);
    return (
      !!token &&
      token.length === this.token.length &&
      timingSafeEqual(Buffer.from(token), Buffer.from(this.token))
    );
  }
  async handle(req: http.IncomingMessage, res: http.ServerResponse) {
    try {
      const url = new URL(req.url || '/', urls.dashboard);
      if (req.headers.host !== '127.0.0.1:4310' && req.headers.host !== 'localhost:4310') {
        res.writeHead(403);
        res.end();
        return;
      }
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader('Cache-Control', 'no-store');
      if (url.pathname.startsWith('/api/') || url.pathname.startsWith('/evidence/')) {
        if (!this.authenticated(req)) {
          res.writeHead(401);
          res.end(
            JSON.stringify({
              error: 'Open the launch URL printed by npm run demo to authorize this browser.',
            })
          );
          return;
        }
      }
      if (req.method === 'POST' || req.method === 'DELETE') {
        if (
          req.headers.origin &&
          ![urls.dashboard, 'http://localhost:4310'].includes(req.headers.origin)
        )
          throw new Error('Cross-origin mutation denied');
        if (req.method === 'DELETE') {
          const match = /^\/api\/runs\/([^/]+)$/.exec(url.pathname);
          res.setHeader('Content-Type', 'application/json');
          if (!match || !this.deleteSavedRun(match[1])) {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Saved run not found' }));
          } else res.end(JSON.stringify(this.store.savedRuns()));
          return;
        }
        let raw = '';
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 10000) throw new Error('Request too large');
        }
        const body = raw ? JSON.parse(raw) : {};
        res.setHeader('Content-Type', 'application/json');
        if (url.pathname === '/api/session') {
          res.setHeader(
            'Set-Cookie',
            `perf_session=${this.token}; HttpOnly; SameSite=Strict; Path=/`
          );
          res.end('{}');
          return;
        }
        if (url.pathname === '/api/stop') {
          res.end('{}');
          setImmediate(() => void this.onStop());
          return;
        }
        if (url.pathname === '/api/runs') {
          res.end(JSON.stringify(this.saveRun(body.name)));
          return;
        }
        await this.action(url.pathname.replace('/api/', ''), body);
        res.end(JSON.stringify(this.state()));
        return;
      }
      if (url.pathname === '/api/models') {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(await this.models()));
        return;
      }
      if (url.pathname === '/api/state') {
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(this.state()));
        return;
      }
      if (url.pathname === '/api/runs' || url.pathname.startsWith('/api/runs/')) {
        res.setHeader('Content-Type', 'application/json');
        const run =
          url.pathname === '/api/runs'
            ? this.store.savedRuns()
            : this.store.savedRun(url.pathname.slice('/api/runs/'.length));
        if (!run) {
          res.writeHead(404);
          res.end(JSON.stringify({ error: 'Saved run not found' }));
        } else res.end(JSON.stringify(run));
        return;
      }
      if (url.pathname === '/api/events') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream', Connection: 'keep-alive' });
        // Replay on reconnect: event IDs alone cannot identify a run across resets.
        let cursor = 0;
        let runId = this.store.get('runId', '');
        const send = () => {
          const state = this.state();
          if (state.runId !== runId) {
            cursor = 0;
            runId = state.runId;
          }
          res.write(`event: state\ndata: ${JSON.stringify(state)}\n\n`);
          for (const e of this.store.events(cursor)) {
            res.write(`id: ${e.id}\nevent: activity\ndata: ${JSON.stringify(e)}\n\n`);
            cursor = e.id;
          }
        };
        send();
        const t = setInterval(send, 750);
        req.on('close', () => clearInterval(t));
        return;
      }
      if (url.pathname === '/api/logs') {
        const query = '{service_name="storefront"}';
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify(
            await jsonFetch(
              `${urls.logs}/loki/api/v1/query_range?${new URLSearchParams({ query, limit: '40', since: '30m' })}`
            )
          )
        );
        return;
      }
      if (url.pathname === '/api/traces') {
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify(
            await jsonFetch(
              `${urls.traces}/api/search?${new URLSearchParams({ q: '{ resource.service.name = "storefront" }', limit: '15', start: String(Math.floor(Date.now() / 1000) - 1800), end: String(Math.floor(Date.now() / 1000)) })}`
            )
          )
        );
        return;
      }
      if (url.pathname.startsWith('/api/trace/')) {
        const id = url.pathname.split('/').at(-1)!;
        if (!/^[a-fA-F0-9]{16,32}$/.test(id)) throw new Error('Invalid trace ID');
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify(
            await jsonFetch(`${urls.traces}/api/traces/${id}`, {
              headers: { Accept: 'application/json' },
            })
          )
        );
        return;
      }
      if (url.pathname === '/api/queries') {
        const d = this.store.get<any>('deployment', null);
        res.end(JSON.stringify(queries(d.deployment, this.cfg.windowSeconds)));
        return;
      }
      let file: string;
      if (url.pathname.startsWith('/evidence/')) {
        const parts = url.pathname.split('/');
        if (
          parts.length !== 4 ||
          !parts.slice(2).every((s) => /^[\w.-]+$/.test(s)) ||
          parts.includes('..')
        )
          throw new Error('Invalid evidence path');
        file = path.join(this.resultsDirectory, parts[2], parts[3]);
      } else
        file = path.join(
          root,
          'dist',
          url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\//, '')
        );
      if (
        !file.startsWith(path.join(root, 'dist') + path.sep) &&
        !file.startsWith(this.resultsDirectory + path.sep)
      )
        throw new Error('Path denied');
      const types: Record<string, string> = {
        '.html': 'text/html',
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.svg': 'image/svg+xml',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.webp': 'image/webp',
        '.json': 'application/json',
        '.md': 'text/plain',
      };
      res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
      res.end(readFileSync(file));
    } catch (e) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: String(e) }));
    }
  }
  async close() {
    if (this.closing) return;
    this.closing = true;
    clearInterval(this.timer);
    this.abort?.abort();
    await this.agent.cancel();
    await this.workflow;
    await this.traffic.stop();
    await this.apps.close();
    this.server?.closeAllConnections();
    await new Promise<void>((r) => (this.server ? this.server.close(() => r()) : r()));
    while (this.tickBusy) await new Promise((r) => setTimeout(r, 25));
    this.store.close();
  }
}
