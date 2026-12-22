<script lang="ts">
  import { successfulTool, telemetryTools } from '../src/tools.ts';
  import { onMount } from 'svelte';
  import AgentSettings from './AgentSettings.svelte';
  import LatencyChart from './LatencyChart.svelte';
  import Icon from './Icon.svelte';
  import type { SavedRunSummary } from '../src/state.ts';
  let savedRun: SavedRunSummary | null = null,
    savedRuns: SavedRunSummary[] = [],
    runName = '',
    deleteError = '',
    savedView = new URLSearchParams(location.search).has('run');
  let state: any = null,
    events: any[] = [],
    tab = 'Overview',
    error = '',
    connected = false,
    pending = '',
    threshold = 180,
    details: any = null,
    trace: any = null;
  const tabs = ['Overview', 'Investigation', 'Fix & Verification'];
  $: incident = state?.incidents?.[0];
  $: settingsLocked = !!state?.workflowActive || (!!incident && !incident.recovered);
  $: settingsKey = JSON.stringify([
    state?.runId,
    state?.config.model,
    state?.config.effort,
    state?.config.serviceTier,
    settingsLocked,
  ]);
  let editing = false;
  const qualities: Record<string, string> = {
    healthy: 'Within threshold',
    breaching: 'Above threshold',
    insufficient: 'Insufficient data',
    unavailable: 'Telemetry unavailable',
  };
  $: telemetryOnly =
    (incident?.investigationMode ??
      state?.investigation?.mode ??
      state?.config?.investigationMode) === 'telemetry-only';
  $: fallbackReason = incident?.investigationMode
    ? incident.fallbackReason
    : state?.investigation?.fallbackReason;
  $: sample = state?.sample;
  $: displayed = events.filter(
    (e) => !incident || e.incident === incident.id || e.kind === 'deployment'
  );
  $: liveMessage = displayed
    .filter((e) => e.data?.method === 'item/agentMessage/delta')
    .slice(-40)
    .map((e) => e.data.delta)
    .join('');
  $: screenshots = displayed.filter((e) => e.kind === 'screenshot').map((e) => e.data);
  $: evidence = displayed.filter((e) => e.kind === 'evidence').flatMap((e) => e.data.files || []);
  $: timeline = compactEvents(displayed);
  $: collected = new Set(displayed.map((e) => successfulTool(e.data.method, e.data.item)));
  const eventLabels: Record<string, string> = {
    agentMessage: 'Codex',
    mcpToolCall: 'Tool call',
    commandExecution: 'Command',
    fileChange: 'Source',
    fallback: 'Evidence mode',
    'app-server': 'Codex',
    phase: 'Workflow',
  };
  function eventName(e: any) {
    const key = e.data.item?.type ?? e.kind;
    return eventLabels[key] || key[0].toUpperCase() + key.slice(1);
  }
  function compactEvents(rows: any[]) {
    const items = new Map<string, any>();
    for (const row of rows) {
      const method = row.data?.method;
      if (
        [
          'item/agentMessage/delta',
          'item/commandExecution/outputDelta',
          'thread/tokenUsage/updated',
        ].includes(method)
      )
        continue;
      const item = row.data?.item;
      if (item?.type === 'agentMessage' && !item.text) continue;
      items.set(item?.id || String(row.id), row);
    }
    return [...items.values()].sort((a, b) => a.id - b.id);
  }
  function logRecords(data: any) {
    return (data?.data?.result || [])
      .flatMap((stream: any) => stream.values || [])
      .map((entry: any) => {
        try {
          return JSON.parse(entry[1]);
        } catch {
          return { message: entry[1] };
        }
      });
  }
  const fmt = (n: any, suffix = '') =>
    typeof n === 'number' && Number.isFinite(n) ? `${n.toFixed(n < 10 ? 1 : 0)}${suffix}` : '—';
  const time = (n: number) => new Date(n).toTimeString().slice(0, 8);
  async function action(name: string, body: any = {}) {
    if (savedView) return;
    pending = name;
    error = '';
    try {
      const r = await fetch('/api/' + name, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      updateState(data);
      if (name === 'settings' && 'thresholdMs' in body) editing = false;
    } catch (e) {
      error = String(e);
    } finally {
      pending = '';
    }
  }
  function updateState(data: any) {
    if (state?.runId !== data.runId) {
      events = [];
      editing = false;
      details = null;
      trace = null;
    }
    state = data;
  }
  async function refreshRuns() {
    const r = await fetch('/api/runs');
    const data = await r.json();
    if (!r.ok) throw new Error(data.error);
    savedRuns = data;
  }
  async function deleteRun(run: SavedRunSummary) {
    if (savedView || pending) return;
    if (
      !confirm(
        `Delete “${run.name}” and its saved evidence? This cannot be undone. The live run will be unchanged.`
      )
    )
      return;
    pending = 'Delete run';
    deleteError = '';
    try {
      const response = await fetch('/api/runs/' + encodeURIComponent(run.id), { method: 'DELETE' });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      savedRuns = data;
    } catch (e) {
      deleteError = String(e);
    } finally {
      pending = '';
    }
  }
  async function saveRun() {
    if (savedView) return;
    pending = 'Save Run';
    error = '';
    try {
      const r = await fetch('/api/runs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: runName }),
      });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error);
      await refreshRuns();
      runName = '';
    } catch (e) {
      error = String(e);
    } finally {
      pending = '';
    }
  }
  async function inspect(kind: string) {
    try {
      const r = await fetch('/api/' + kind);
      details = await r.json();
      if (!r.ok) throw new Error(details.error);
    } catch (e) {
      error = String(e);
    }
  }
  async function loadTrace(id: string) {
    const r = await fetch('/api/trace/' + id);
    trace = await r.json();
  }
  function spans(t: any) {
    return (t?.batches || t?.resourceSpans || [])
      .flatMap((r: any) =>
        (r.scopeSpans || r.instrumentationLibrarySpans || []).flatMap((s: any) => s.spans || [])
      )
      .sort((a: any, b: any) => Number(a.startTimeUnixNano) - Number(b.startTimeUnixNano));
  }
  function describe(e: any) {
    const d = e.data;
    if (e.kind === 'deployment') {
      const target =
        d.change === 'regression'
          ? 'Regression'
          : d.change === 'candidate'
            ? 'Candidate'
            : 'Storefront';
      return `${target} deployed · ${d.revision?.slice(0, 8) || ''}`;
    }
    if (e.kind === 'evidence') return `${d.files?.length ?? 0} files saved locally`;
    if (e.kind === 'screenshot') return 'Browser screenshot captured';
    if (e.kind === 'app-server') {
      const i = d.item;
      if (i?.type === 'agentMessage') {
        try {
          return JSON.parse(i.text).diagnosis || i.text;
        } catch {
          return i.text;
        }
      }
      if (i?.type === 'mcpToolCall') {
        const name = telemetryTools[`${i.server}/${i.tool}`] || `${i.server} / ${i.tool}`;
        const status = i.error || i.result?.isError ? 'failed' : i.status;
        return `${name} · ${status === 'inProgress' ? 'in progress' : status}`;
      }
      if (i?.type === 'commandExecution') return `$ ${i.command} · ${i.status}`;
      if (i?.type === 'fileChange') return `Source change · ${i.status}`;
      if (d.method === 'item/agentMessage/delta') return d.delta;
      return d.method;
    }
    return d.message || d.phase || d.publishing || e.kind;
  }
  onMount(() => {
    let es: EventSource;
    async function init() {
      try {
        const token = new URLSearchParams(location.hash.slice(1)).get('token');
        if (token) {
          await fetch('/api/session', {
            method: 'POST',
            headers: { Authorization: 'Bearer ' + token },
          });
          historyReplace();
        }
        const runId = new URLSearchParams(location.search).get('run');
        await refreshRuns();
        const r = await fetch(
          savedView ? '/api/runs/' + encodeURIComponent(runId || '') : '/api/state'
        );
        const data = await r.json();
        if (!r.ok) throw new Error(data.error);
        if (savedView) {
          savedRun = data;
          state = data.state;
          events = data.events;
          threshold = state.config.thresholdMs;
          return;
        }
        state = data;
        threshold = data.config.thresholdMs;
        es = new EventSource('/api/events');
        es.onopen = () => (connected = true);
        es.onerror = () => (connected = false);
        es.addEventListener('state', (e) => updateState(JSON.parse(e.data)));
        es.addEventListener('activity', (e) => {
          const row = JSON.parse(e.data);
          if (!events.some((x) => x.id === row.id)) events = [...events, row];
        });
      } catch (e) {
        error = String(e);
      }
    }
    void init();
    return () => es?.close();
  });
  function historyReplace() {
    window.history.replaceState(null, '', location.pathname + location.search);
  }
</script>

<svelte:head
  ><title>Pulse · {savedView ? 'Saved run' : state?.status || 'Performance agent'}</title
  ></svelte:head
>

<div class="topbar">
  <div class="container">
    <a class="brand" href="/" aria-label="Pulse performance agent home">
      <span><Icon name="pulse" size={25} /></span>pulse
    </a>
    <nav aria-label="Performance agent">
      {#each tabs as t, i}
        <button aria-current={tab === t ? 'page' : undefined} onclick={() => (tab = t)}>
          <Icon name={i === 0 ? 'overview' : i === 1 ? 'search' : 'verify'} />
          {t}
        </button>
      {/each}
    </nav>
    <div class="sessions">
      <span class="connection" class:offline={!connected}>
        {#if !savedView}<i class="dot"></i>{/if}
        {savedView ? 'Read only' : connected ? 'Live' : 'Connecting'}
      </span>
      <button popovertarget="runs" class="saved-button">
        <Icon name="saved" size={16} /> Saved runs <span>{savedRuns.length}</span><Icon
          name="down"
          size={14}
        />
      </button>
      <div
        id="runs"
        popover="auto"
        ontoggle={(e) => {
          deleteError = '';
          if (e.newState === 'open') void refreshRuns().catch((e) => (error = String(e)));
        }}
      >
        <h2>Saved runs</h2>
        {#if !savedView}
          <form
            onsubmit={(e) => {
              e.preventDefault();
              void saveRun();
            }}
          >
            <input
              aria-label="Run name"
              placeholder="Rehearsal name"
              bind:value={runName}
              maxlength="100"
              required
            />
            <button
              class="primary"
              disabled={!!pending ||
                !incident ||
                state?.busy ||
                state?.workflowActive ||
                !runName.trim()}>Save Run</button
            >
          </form>
          {#if !incident || state?.workflowActive || state?.busy}
            <p>You can save a run once the investigation finishes.</p>
          {/if}
        {/if}
        {#if deleteError}<p role="alert">{deleteError}</p>{/if}
        {#each savedRuns as run (run.id)}
          <div class="saved-row">
            <a href={`/?run=${run.id}`} target="_blank" rel="noreferrer">
              {run.name}
              <Icon name="external" size={14} />
              <small>{new Date(run.savedAt).toLocaleString()} · {run.status}</small>
            </a>
            {#if !savedView}
              <button
                aria-label={`Delete saved run ${run.name}`}
                disabled={!!pending}
                onclick={() => deleteRun(run)}>Delete</button
              >
            {/if}
          </div>
        {:else}
          <p>No saved runs yet.</p>
        {/each}
      </div>
    </div>
  </div>
</div>

<main class="container">
  {#if error}
    <div class="notice danger" role="alert">
      {error}<button onclick={() => (error = '')} aria-label="Dismiss error"
        ><Icon name="close" /></button
      >
    </div>
  {/if}
  {#if !state}
    <section class="panel empty">
      <div class="empty-icon"><Icon name="pulse" size={30} /></div>
      <h1>Local performance lab</h1>
      <p>Run <code>npm run demo</code> and open the launch link to connect this browser.</p>
    </section>
  {:else}
    {#if savedRun}
      <section class="notice saved">
        <div>
          <h2>{savedRun.name}</h2>
          <p>Read-only snapshot · {new Date(savedRun.savedAt).toLocaleString()}</p>
        </div>
        <a class="button" href="/" target="_blank" rel="noreferrer"
          >Open live demo <Icon name="external" /></a
        >
      </section>
    {/if}
    <header>
      <div>
        <div class="title">
          <h1>{tab === 'Overview' ? 'Forma storefront' : tab}</h1>
          <span
            class="status"
            class:warn={state.status === 'Blocked'}
            aria-label={`Agent status: ${state.status}`}
          >
            <i class="dot"></i>{state.status}
          </span>
        </div>
        <div class="context">
          {#if tab !== 'Overview'}<span>Forma storefront</span>{/if}
          <code><b>GET</b> /api/products</code>
          {#if state.deployment?.revision}
            <span title={`Deployed revision ${state.deployment.revision}`}
              ><Icon name="revision" size={16} /><code>{state.deployment.revision.slice(0, 8)}</code
              ></span
            >
          {/if}
        </div>
      </div>
      {#if tab === 'Overview' && !savedView}
        <div class="controls run-controls">
          <button
            class="primary"
            disabled={!!pending || state.busy}
            onclick={() => action(state.traffic.active ? 'traffic-stop' : 'traffic-start')}
          >
            <Icon name={state.traffic.active ? 'stop' : 'play'} size={15} />
            {state.traffic.active ? 'Stop Traffic' : 'Start Traffic'}
          </button>
          {#if incident?.validation?.passed && !incident.recovered}
            <button
              disabled={!!pending ||
                state.busy ||
                state.workflowActive ||
                incident.phase !== 'PR Ready' ||
                incident.deployed}
              onclick={() => action('candidate', { id: incident.id })}
              ><Icon name="deploy" />
              {incident.deployed ? 'Candidate deployed' : 'Deploy Candidate Locally'}
            </button>
          {:else}
            <button
              disabled={!!pending || state.busy || (!!incident && !incident.recovered)}
              onclick={() => action('regression')}><Icon name="deploy" />Deploy Regression</button
            >
          {/if}
          <button
            class="reset"
            disabled={!!pending || state.busy}
            aria-label="Reset Demo"
            title="Reset Demo"
            onclick={() => {
              if (
                confirm(
                  'Reset to the healthy revision and clear active incident state? Existing worktrees, branches and evidence will be preserved.'
                )
              )
                action('reset');
            }}><Icon name="reset" /><span>Reset Demo</span></button
          >
        </div>
      {/if}
    </header>
    {#if pending}<p class="working" role="status">Working on {pending}…</p>{/if}
    {#if tab === 'Overview'}
      <section class="metrics" aria-label="Deployed storefront metrics">
        <div class="metric">
          <div class="label"><Icon name="latency" />p95 latency</div>
          <div class="value" class:hot={sample?.quality === 'breaching'}>
            {fmt(sample?.p95Ms)}<span>ms</span>
          </div>
          <span
            class="quality"
            class:good={sample?.quality === 'healthy'}
            class:hot={sample?.quality === 'breaching'}
          >
            {#if sample?.quality === 'healthy'}<Icon
                name="check"
                size={15}
              />{:else if sample?.quality === 'breaching'}<Icon name="alert" size={15} />{/if}
            {qualities[sample?.quality] || 'Waiting for telemetry'}
          </span>
        </div>
        <div class="metric">
          <div class="label">
            <Icon name="threshold" />Alert threshold
            {#if !savedView && !settingsLocked}
              <button
                class="edit"
                aria-label="Edit threshold"
                title="Edit threshold"
                onclick={() => {
                  threshold = state.config.thresholdMs;
                  editing = !editing;
                }}
              >
                <Icon name={editing ? 'close' : 'edit'} size={14} />
              </button>
            {/if}
          </div>
          {#if editing && !savedView && !settingsLocked}
            <form
              class="edit-form"
              onsubmit={(e) => {
                e.preventDefault();
                void action('settings', { thresholdMs: threshold });
              }}
            >
              <input
                type="number"
                aria-label="Threshold in milliseconds"
                bind:value={threshold}
                min="1"
                max="10000"
                required
              />
              <button class="primary" disabled={!!pending}>Update</button>
            </form>
          {:else}
            <div class="value">{state.config.thresholdMs}<span>ms</span></div>
          {/if}
          <p>Alert after {state.config.sustainSeconds}s above threshold</p>
        </div>
        <div class="metric">
          <div class="label"><Icon name="pulse" />Request rate</div>
          <div class="value">{fmt(sample?.rps)}<span>req/s</span></div>
          <p>{state.traffic.active ? 'Traffic running' : 'Traffic stopped'}</p>
        </div>
        <div class="metric">
          <div class="label"><Icon name="alert" />Server errors</div>
          <div class="value">
            {fmt(sample?.errorRate == null ? null : sample.errorRate * 100)}<span>%</span>
          </div>
          <p>HTTP 5xx responses</p>
        </div>
      </section>
      {#key settingsKey}
        <AgentSettings
          config={state.config}
          saved={savedView}
          locked={settingsLocked}
          pending={!!pending || state.busy}
          apply={(selection) => action('settings', selection)}
        />
      {/key}
      <LatencyChart
        history={state.history || []}
        {events}
        config={state.config}
        {sample}
        active={state.traffic.active}
        saved={savedView}
      />
      {#if state.traffic.errors || state.traffic.skipped}
        <p class="working">
          The traffic generator recorded {state.traffic.errors} failed requests and {state.traffic
            .skipped} skipped slots. Deployments can interrupt connections.
        </p>
      {/if}
    {/if}
    <div class="environment">
      <div class="mode">
        <Icon name={telemetryOnly ? 'telemetry' : 'monitor'} />
        <strong>{telemetryOnly ? 'Telemetry only' : 'Browser + telemetry'}</strong>
        {#if fallbackReason}<span>{fallbackReason}</span>{/if}
      </div>
      {#if !savedView}
        <div class="resources">
          <a href={state.urls.app} target="_blank" rel="noreferrer"
            >Open Demo App <Icon name="external" size={15} /></a
          >
          <a
            href={state.urls.grafana + '/d/storefront/local-storefront'}
            target="_blank"
            rel="noreferrer">Open Grafana <Icon name="external" size={15} /></a
          >
        </div>
      {/if}
    </div>
    {#if tab === 'Investigation'}
      <div class="investigation-grid">
        <section class="panel">
          <div class="section-heading">
            <div>
              <h2>Agent activity</h2>
              <p>Public findings and tool calls from Codex</p>
            </div>
            {#if !savedView && incident && ['Investigating', 'Fixing', 'Validating'].includes(incident.phase)}<button
                onclick={() => action('cancel')}>Cancel</button
              >{/if}
          </div>
          {#if !incident}<div class="empty">
              <div class="empty-icon"><Icon name="search" size={26} /></div>
              <h3>Watching for a sustained breach</h3>
              <p>A fresh, sufficiently sampled breach opens one isolated investigation.</p>
            </div>{:else}<div class="incident-meta">
              <code>{incident.id.slice(0, 8)}</code><span
                >Thread {incident.threadId?.slice(0, 16) || 'pending'}</span
              ><span>{incident.tokens.toLocaleString()} tokens</span>
            </div>
            {#if incident.error}<div class="notice danger">
                {incident.error}{#if !savedView && incident.phase === 'Blocked'}<button
                    onclick={() => action('retry', { id: incident.id })}>Retry same incident</button
                  >{/if}
              </div>{/if}{#if liveMessage}<details class="live-message">
                <summary>Latest streamed agent message</summary>
                <pre>{liveMessage}</pre>
              </details>{/if}
            <div class="timeline">
              {#each timeline as e}<article>
                  <time>{time(e.at)}</time>
                  <div>
                    <span class="event-kind">{eventName(e)}</span>
                    <p>{describe(e)}</p>
                    {#if e.data.item?.type === 'mcpToolCall' || e.data.item?.type === 'commandExecution'}<details
                      >
                        <summary>Tool details</summary>
                        <pre>{JSON.stringify(e.data.item, null, 2)}</pre>
                      </details>{/if}
                  </div>
                </article>{/each}
            </div>{/if}
        </section>
        <div class="right-column">
          <section class="panel">
            <h2>Telemetry evidence</h2>
            <p>Codex needs all four sources before editing.</p>
            <ul class="checklist">
              {#each Object.entries(telemetryTools) as [tool, label]}
                <li class:good={collected.has(tool)}>
                  {label}
                  {#if collected.has(tool)}<span><Icon name="check" size={15} /> Collected</span>
                  {:else}<span
                      >{!incident || incident.phase === 'Investigating'
                        ? 'Pending'
                        : 'Missing'}</span
                    >{/if}
                </li>
              {/each}
            </ul>
            <p>
              {savedView
                ? 'Recorded tool requests and responses are available under Tool details in Agent activity. Live telemetry queries are disabled in this snapshot.'
                : 'Query the same local sources the agent uses.'}
            </p>
            <div class="controls compact">
              <button disabled={savedView} onclick={() => inspect('queries')}>Metric query</button
              ><button disabled={savedView} onclick={() => inspect('logs')}>Logs</button><button
                disabled={savedView}
                onclick={() => inspect('traces')}>Traces</button
              >
            </div>
            {#if details?.traces}<div class="trace-list">
                {#each details.traces as t}<button onclick={() => loadTrace(t.traceID)}
                    >{t.rootTraceName || 'HTTP request'} <b>{t.durationMs}ms</b><small
                      >{t.traceID.slice(0, 16)}</small
                    ></button
                  >{/each}
              </div>{:else if details?.data?.resultType === 'streams'}
              <div class="log-records">
                {#each logRecords(details) as record}
                  <article>
                    <p>
                      <b>{record.route || record.message}</b> · {fmt(record.duration_ms, ' ms')} · HTTP
                      {record.status}
                    </p>
                    {#if record.trace_id}<button onclick={() => loadTrace(record.trace_id)}
                        >Trace {record.trace_id.slice(0, 16)} ↗</button
                      >{/if}
                  </article>
                {/each}
                {#if !logRecords(details).length}<p>No matching logs in this window.</p>{/if}
              </div>
            {:else if details}<pre class="query-result">{JSON.stringify(
                  details,
                  null,
                  2
                )}</pre>{/if}{#if trace}{@const rows = spans(trace)}{@const start = Number(
                rows[0]?.startTimeUnixNano || 0
              )}{@const end = Math.max(
                ...rows.map((s: any) => Number(s.endTimeUnixNano)),
                start + 1
              )}
              <h3>Trace waterfall</h3>
              <div class="waterfall">
                {#each rows as span}<div>
                    <span title={span.name}>{span.name}</span>
                    <div class="track">
                      <i
                        style={`margin-left:${((Number(span.startTimeUnixNano) - start) / (end - start)) * 100}%;width:${Math.max(1, ((Number(span.endTimeUnixNano) - Number(span.startTimeUnixNano)) / (end - start)) * 100)}%`}
                      ></i>
                    </div>
                    <small
                      >{(
                        (Number(span.endTimeUnixNano) - Number(span.startTimeUnixNano)) /
                        1e6
                      ).toFixed(1)}ms</small
                    >
                  </div>{/each}
              </div>{/if}
          </section>
          <section class="panel">
            <h2>{telemetryOnly ? 'Investigation evidence' : 'Browser evidence'}</h2>
            {#if telemetryOnly}<p>
                The agent uses telemetry and application code. Chrome screenshots and browser
                performance traces are unavailable in telemetry-only mode.
              </p>{/if}
            {#each screenshots as s}<a href={s.url} target="_blank" rel="noreferrer"
                ><img src={s.url} alt="Browser screenshot captured by Chrome DevTools MCP" /></a
              >{/each}{#each evidence.filter((e) => /\.(png|jpg|webp)$/.test(e.name) && !screenshots.some((s) => s.url === e.url)) as e}<a
                href={e.url}
                target="_blank"
                rel="noreferrer"><img src={e.url} alt={e.name} /></a
              >{/each}{#if !telemetryOnly && !screenshots.length && !evidence.length}<p>
                Screenshots appear after the agent captures them.
              </p>{/if}{#each evidence as e}<a
                class="evidence-link"
                href={e.url}
                target="_blank"
                rel="noreferrer">{e.name} ↗</a
              >{/each}
          </section>
        </div>
      </div>
    {:else if tab === 'Fix & Verification'}
      {#if !incident}<section class="panel empty">
          <div class="empty-icon"><Icon name="code" size={26} /></div>
          <h2>A measured fix starts with evidence</h2>
          <p>
            When the agent has a diagnosis and a patch, independent validation results will appear
            here.
          </p>
        </section>{:else}<div class="notice" class:danger={incident.phase === 'Blocked'}>
          {incident.recovered
            ? 'Fresh monitored measurements confirm local recovery.'
            : incident.validation?.passed
              ? 'Candidate improvement validated locally. Recovery requires deployment and fresh monitored measurements.'
              : incident.error || 'Independent checks must pass before deployment.'}
        </div>
        <div class="verification-grid">
          <section class="panel">
            <h2>Diagnosis</h2>
            <p>
              {incident.outcome?.diagnosis || incident.diagnosis || 'Investigation in progress.'}
            </p>
            <div class="diff-header">
              <h2>Application patch</h2>
              <code>{incident.branch || 'Worktree pending'}</code>
            </div>
            <pre
              class="diff">{#each (incident.diff || 'No patch available yet.').split('\n') as line}<span
                  class:add={line.startsWith('+')}
                  class:remove={line.startsWith('-')}>{line}{'\n'}</span
                >{/each}</pre>
          </section>
          <section class="panel">
            <h2>Independent verification</h2>
            <p>Separate baseline and candidate instances. Identical fixture and offered load.</p>
            {#if incident.validation}{@const v = incident.validation}
              {@const peak = Math.max(v.baseline.p95Ms, v.candidate.p95Ms, 1)}
              {#each [v.baseline, v.candidate] as result, index}
                <div class="compare">
                  <span>{index ? 'Candidate' : 'Affected baseline'}</span>
                  <b>{fmt(result.p95Ms)} <small>ms p95</small></b>
                </div>
                <div class="bar" class:baseline={!index}>
                  <div style:width={`${(100 * result.p95Ms) / peak}%`}></div>
                </div>
              {/each}
              {#if v.baseline.p95Ms && v.candidate.p95Ms}
                <h3 class:good={v.passed} class:hot={v.improvement < 0}>
                  {v.improvement === 0
                    ? 'Unchanged p95'
                    : `${fmt(Math.abs(v.improvement) * 100)}% ${v.improvement > 0 ? 'lower' : 'higher'} p95`}
                </h3>
              {/if}
              <div class="check-row">
                <span>Correctness</span><b>{v.correctness.candidate.checks} cases passed</b>
              </div>
              <div class="check-row">
                <span>Performance gate</span><b>{v.passed ? 'Passed' : 'Blocked'}</b>
              </div>
              <div class="check-row">
                <span>Measured samples</span><b>{v.baseline.requests} / {v.candidate.requests}</b>
              </div>
              <div class="check-row">
                <span>Errors · baseline / candidate</span><b
                  >{v.baseline.errors} / {v.candidate.errors}</b
                >
              </div>
              <p>
                {v.methodology.rounds} alternating rounds · {v.methodology.warmupSeconds}s warm-up · {v
                  .methodology.secondsPerRound}s per measurement · {v.methodology.rps} req/s
              </p>
              <details>
                <summary>Full methodology and results</summary>
                <pre>{JSON.stringify(v, null, 2)}</pre>
              </details>{:else}<div class="empty">
                <p>Waiting for an application patch and independent benchmark results.</p>
              </div>{/if}
          </section>
        </div>
        <section class="panel publish-panel">
          <div>
            <h2>{incident.prUrl ? 'Draft pull request ready' : 'Review & deployment'}</h2>
            <p>
              {incident.publishing ||
                'Publishing waits for independent correctness and performance gates.'}
            </p>
            {#if incident.error}<p class="error-text">{incident.error}</p>{/if}
          </div>
          <div class="controls">
            {#if incident.prUrl}<a
                class="button"
                href={incident.prUrl}
                target="_blank"
                rel="noreferrer">Open draft PR ↗</a
              >{/if}{#if incident.validation?.passed}<a
                class="button"
                href={`/evidence/${state.evidenceDirectories?.[incident.id] || incident.id}/PR.md`}
                target="_blank"
                rel="noreferrer">PR evidence</a
              ><button
                class="primary"
                disabled={savedView ||
                  !!pending ||
                  state.workflowActive ||
                  incident.phase !== 'PR Ready' ||
                  incident.deployed}
                onclick={() => action('candidate', { id: incident.id })}
                >{incident.deployed ? 'Candidate deployed' : 'Deploy Candidate Locally'}</button
              >{#if !savedView && state.config.targetRemote}<button
                  onclick={() => action('publish', { id: incident.id })}>Retry publishing</button
                >{/if}{/if}
          </div>
        </section>{/if}
    {/if}
  {/if}
</main>
