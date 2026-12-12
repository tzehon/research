<script lang="ts">
  import type { Sample } from '../src/metrics.ts';
  import type { Config } from '../src/config.ts';
  import { latencyChart, type ChartEvent } from './chart.ts';
  import Icon from './Icon.svelte';

  export let history: Sample[];
  export let events: ChartEvent[];
  export let config: Config;
  export let active: boolean;
  export let saved: boolean;
  export let sample: Sample | null;
  let width = 900;
  let selected = 0;
  let inspecting = false;
  const time = (at: number) => new Date(at).toTimeString().slice(0, 8);
  const quality = (s: Sample) =>
    s.quality === 'unavailable' || s.p95Ms === null ? 'No data' : `${s.p95Ms.toFixed(1)} ms`;

  $: chart = latencyChart(
    history,
    events,
    config.thresholdMs,
    config.pollSeconds,
    Math.max(200, width)
  );
  $: top = chart.markers.length && !chart.crowded ? (chart.compact ? 48 : 68) : 12;
  $: bottom = top + (width < 500 ? 155 : 188);
  $: y = (value: number) => bottom - (value / chart.ticks[4]) * (bottom - top);
  $: paths = chart.segments.map((segment) => ({
    line: segment.map((s) => `${chart.x(s.at)},${y(s.p95Ms!)}`).join(' '),
    start: chart.x(segment[0].at),
    end: chart.x(segment.at(-1)!.at),
    height: y(segment[0].p95Ms!),
    single: segment.length === 1,
  }));
  $: latest = history.at(-1);
  $: focus = inspecting ? history[selected] : undefined;

  function inspectPoint(e: PointerEvent) {
    const bounds = (e.currentTarget as HTMLInputElement).getBoundingClientRect();
    const at =
      chart.first + ((e.clientX - bounds.left) / bounds.width) * (chart.last - chart.first);
    selected = history.reduce(
      (near, s, i) => (Math.abs(at - s.at) < Math.abs(at - history[near].at) ? i : near),
      0
    );
    inspecting = true;
  }
</script>

<section class="chart" aria-label="Request latency over time">
  <div class="chart-head">
    <h2>Request latency</h2>
    <div class="legend">
      <span>p95 latency (ms)</span><span class="limit">Threshold · {config.thresholdMs} ms</span>
    </div>
  </div>
  <div class="plot" bind:clientWidth={width}>
    <svg
      width="100%"
      height={bottom + 34}
      role="img"
      aria-label={`95th percentile latency in milliseconds. Alert threshold ${config.thresholdMs} ms. ${chart.markers.map((m) => m.label + ' at ' + time(m.at)).join('. ')}`}
    >
      <defs>
        <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
          <stop stop-color="#46e8b8" stop-opacity=".26" />
          <stop offset="100%" stop-color="#46e8b8" stop-opacity=".015" />
        </linearGradient>
      </defs>
      {#each chart.ticks as tick}
        <line x1={chart.left} x2={chart.right} y1={y(tick)} y2={y(tick)} stroke="#ffffff1f" />
        <text x={chart.left - 10} y={y(tick) + 4} text-anchor="end">{+tick.toPrecision(4)}</text>
      {/each}
      {#if history.length}
        {#each chart.times as at, i}
          <text
            x={chart.x(at)}
            y={bottom + 24}
            text-anchor={i === 0 ? 'start' : i === chart.times.length - 1 ? 'end' : 'middle'}
            >{time(at)}</text
          >
        {/each}
      {/if}
      {#each paths as p}
        {#if p.single}
          <circle cx={p.start} cy={p.height} r="3" fill="var(--mint)" />
        {:else}
          <polygon points={`${p.start},${bottom} ${p.line} ${p.end},${bottom}`} fill="url(#area)" />
          <polyline
            points={p.line}
            fill="none"
            stroke="var(--mint)"
            stroke-width="2.5"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
        {/if}
      {/each}
      <line
        x1={chart.left}
        x2={chart.right}
        y1={y(config.thresholdMs)}
        y2={y(config.thresholdMs)}
        stroke="#ffbe73"
        stroke-width="1.5"
        stroke-dasharray="6 6"
      />
      {#each chart.markers as marker}
        <g class={marker.kind}>
          <title>{marker.label} · {time(marker.at)}</title>
          {#if !chart.crowded}<path
              d={`M${marker.center} ${top - 24} L${marker.point} ${top}`}
              fill="none"
              stroke="currentColor"
            />{/if}
          <line
            x1={marker.point}
            x2={marker.point}
            y1={top}
            y2={bottom}
            stroke="currentColor"
            stroke-opacity=".6"
            stroke-dasharray="3 5"
          />
          <circle cx={marker.point} cy={top} r="3" fill="currentColor" />
        </g>
      {/each}
      {#if latest && latest.p95Ms !== null && latest.quality !== 'unavailable'}
        <circle
          cx={chart.x(latest.at)}
          cy={y(latest.p95Ms)}
          r="8"
          fill="var(--mint)"
          opacity=".2"
        />
        <circle
          cx={chart.x(latest.at)}
          cy={y(latest.p95Ms)}
          r="4"
          fill="var(--mint)"
          stroke="#132f31"
          stroke-width="1.5"
        />
      {/if}
      {#if focus}
        <line x1={chart.x(focus.at)} x2={chart.x(focus.at)} y1={top} y2={bottom} stroke="#fff9" />
        {#if focus.quality !== 'unavailable' && focus.p95Ms !== null}
          <circle cx={chart.x(focus.at)} cy={y(focus.p95Ms)} r="4" fill="white" stroke="#132f31" />
        {/if}
      {/if}
    </svg>
    {#each chart.crowded ? [] : chart.markers as marker}
      <div
        class={`flag ${marker.kind}`}
        class:compact={chart.compact}
        style:left={marker.center + 'px'}
      >
        {#if chart.compact}{marker.number}
        {:else}
          <strong>{marker.label}</strong>
          <time>{time(marker.at)}</time>
        {/if}
      </div>
    {/each}
    {#if !paths.length}
      <div class="waiting" style:top={top + (bottom - top) * 0.59 + 'px'}>
        <Icon name="pulse" size={26} />
        {#if saved}No latency samples in this snapshot
        {:else if !active}Start traffic to see request latency
        {:else if sample?.quality === 'unavailable'}Waiting for fresh telemetry
        {:else}Collecting the first requests…{/if}
      </div>
    {:else}
      <input
        type="range"
        aria-label="Inspect latency samples"
        min="0"
        max={history.length - 1}
        aria-valuetext={focus ? `${time(focus.at)} · ${quality(focus)}` : undefined}
        style:left={chart.left + 'px'}
        style:width={chart.right - chart.left + 'px'}
        style:top={top + 'px'}
        style:height={bottom - top + 'px'}
        bind:value={selected}
        onpointermove={inspectPoint}
        onpointerdown={inspectPoint}
        onpointerleave={() => (inspecting = false)}
        onfocus={() => (inspecting = true)}
        onblur={() => (inspecting = false)}
        onkeydown={(e) => (inspecting = e.key !== 'Escape')}
      />
      {#if focus}
        <div
          class="tooltip"
          style:top={top + 4 + 'px'}
          style:left={Math.max(0, Math.min(width - 122, chart.x(focus.at) - 61)) + 'px'}
        >
          {time(focus.at)} <b>{quality(focus)}</b>
        </div>
      {/if}
    {/if}
  </div>
  {#if chart.compact}
    <ol aria-label="Chart events">
      {#each chart.markers as marker}
        <li class={marker.kind}>
          {#if !chart.crowded}<b>{marker.number}</b>{/if}{marker.label}
          <time>{time(marker.at)}</time>
        </li>
      {/each}
    </ol>
  {/if}
  <div class="chart-footer">
    <span>Window <b>{config.windowSeconds}s</b></span>
    <span>Est. samples <b>{sample ? Math.round(sample.count).toLocaleString() : '—'}</b></span>
    <span
      >Sample age <b
        >{sample?.ageSeconds == null ? '—' : Math.max(0, sample.ageSeconds).toFixed(1) + 's'}</b
      ></span
    >
    <span>Minimum <b>{config.minSamples} requests</b></span>
  </div>
</section>

<style>
  .chart {
    --mint: #60edbd;
    color: white;
    background: radial-gradient(ellipse at top left, #1b3e40, transparent 72%), #10292c;
    border: 1px solid #10292c;
    box-shadow: 0 4px 10px #0c252619;
    border-radius: var(--radius);
    overflow: hidden;
    padding: 23px 26px 0;
  }
  .chart-head,
  .legend,
  .legend span,
  .chart-footer,
  .waiting,
  ol,
  li {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
  }
  .chart-head {
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 20px;
  }
  .legend {
    gap: 8px 22px;
    font-size: 12px;
    color: #e1edea;
  }
  .legend span {
    gap: 8px;
  }
  .legend span::before {
    content: '';
    width: 22px;
    border-top: 2px solid var(--mint);
  }
  .legend .limit::before {
    border-top: 2px dashed #ffbe73;
  }
  .plot {
    position: relative;
  }
  svg {
    display: block;
    overflow: visible;
  }
  text,
  time {
    fill: #bcd3d2;
    font: 12px var(--mono);
  }
  .waiting,
  .flag,
  .tooltip,
  input {
    position: absolute;
  }
  .waiting {
    color: #d1e3df;
    gap: 10px;
    background: #173638;
    padding: 6px 14px;
    border-radius: 8px;
    left: 50%;
    transform: translate(-50%, -50%);
    width: max-content;
    max-width: 85%;
    justify-content: center;
    font-size: 13px;
  }
  .deployment {
    color: #9acaff;
  }
  .incident {
    color: #ffac97;
  }
  .recovery {
    color: var(--mint);
  }
  .flag,
  li b {
    border-radius: 7px;
    text-align: center;
    background: color-mix(in srgb, currentColor 12%, transparent);
    font-size: 12px;
  }
  .flag {
    top: 0;
    padding: 6px 10px;
    transform: translateX(-50%);
    width: max-content;
  }
  .flag time {
    font-size: 11px;
    display: block;
    margin-top: 2px;
  }
  .flag.compact,
  li b {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    padding: 0;
    font-weight: 650;
  }
  ol {
    list-style: none;
    font-size: 12px;
    gap: 8px 16px;
    padding: 0;
  }
  li {
    gap: 6px;
  }
  input {
    padding: 0;
    border: none;
    opacity: 0;
    cursor: crosshair;
    margin: 0;
  }
  .plot:focus-within {
    outline: 2px solid #60edbd;
    outline-offset: 4px;
    border-radius: 4px;
  }
  .tooltip {
    width: 122px;
    padding: 10px;
    background: white;
    font: 12px var(--mono);
    border-radius: 7px;
    color: var(--ink);
    text-align: center;
    pointer-events: none;
    box-shadow: 0 4px 16px #0003;
  }
  .tooltip b {
    display: block;
    margin-top: 5px;
    font-size: 15px;
  }
  .chart-footer {
    gap: 10px 32px;
    color: #b3c8c8;
    font-size: 12px;
    margin-top: 12px;
    padding: 16px 0;
    border-top: 1px solid #ffffff24;
  }
  .chart-footer b {
    color: #ecf5f2;
    margin-left: 4px;
    font-weight: 550;
  }
  @media (max-width: 650px) {
    .chart {
      padding: 18px 14px 0;
    }
    .chart-head {
      margin-bottom: 15px;
    }
    .legend {
      font-size: 11px;
      gap: 12px;
    }
    .chart-footer {
      gap: 10px 14px;
      font-size: 11px;
    }
    text {
      font-size: 10px;
    }
    .waiting {
      font-size: 12px;
      text-align: center;
    }
  }
</style>
