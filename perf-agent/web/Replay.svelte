<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { Config } from '../src/config.ts';
  import type { Sample } from '../src/metrics.ts';
  import demo from '../config/demo.json';
  import LatencyChart from './LatencyChart.svelte';

  const config: Config = { ...demo, investigationMode: 'auto', effort: null, serviceTier: null };
  const baseline = [54, 48, 59, 51, 62, 56, 49, 58, 52, 55];
  const spike = [124, 238, 302, 310, 286, 330, 307, 349, 331, 365, 328, 346, 318, 340];
  const recovery = [286, 153, 92, 63, 54, 58, 47, 56, 51, 48, 53, 49];
  const start = new Date(2026, 0, 1, 12).getTime();
  const samples: Sample[] = [...baseline, ...spike, ...recovery].map((p95Ms, i) => ({
    at: start + i * config.pollSeconds * 1000,
    p95Ms,
    quality: p95Ms > config.thresholdMs ? 'breaching' : 'healthy',
    deployment: 'storefront',
    rps: config.trafficRps,
    count: config.trafficRps * config.windowSeconds,
    windowSeconds: config.windowSeconds,
    ageSeconds: 0,
    errorRate: 0,
  }));
  const events = [
    { id: 1, at: samples[18].at, kind: 'incident', data: {} },
    { id: 2, at: samples[33].at, kind: 'recovery', data: {} },
  ];

  let count = baseline.length;
  let timer: ReturnType<typeof setInterval> | undefined;
  $: sample = samples[count - 1];
  $: status =
    sample.at >= events[1].at
      ? 'Recovered'
      : sample.at >= events[0].at
        ? 'Incident open'
        : sample.quality === 'breaching'
          ? 'Above threshold'
          : 'Healthy';

  function replay() {
    count = baseline.length;
    timer = setInterval(() => {
      count++;
      if (count === samples.length) {
        clearInterval(timer);
        timer = undefined;
      }
    }, 280);
  }
  onDestroy(() => clearInterval(timer));
</script>

<div class="replay">
  <div class="identity">
    <img src="/favicon.svg" alt="" width="28" /> Perf Agent <span>Simulated traffic</span>
  </div>
  <div class="heading">
    <div>
      <h1>Storefront incident replay</h1>
      <p>GET /api/products · p95 latency</p>
    </div>
    <button class="primary" disabled={!!timer} onclick={replay}
      >{timer ? 'Replaying…' : 'Replay incident'}</button
    >
  </div>
  <div class="reading">
    <strong>{sample.p95Ms} ms</strong>
    <span role="status" class:alert={status === 'Incident open' || status === 'Above threshold'}
      >{status}</span
    >
  </div>
  <LatencyChart
    history={samples.slice(0, count)}
    events={events.filter((e) => e.at <= sample.at)}
    {sample}
    {config}
    active
    saved={false}
  />
</div>

<style>
  .replay {
    width: min(94%, 980px);
    margin: 0 auto;
  }
  .heading,
  .identity,
  .reading {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .identity {
    font-size: 16px;
    font-weight: 650;
  }
  .identity img {
    width: 28px;
    height: 28px;
    margin: 0;
    border: 0;
  }
  .identity span {
    font-size: 13px;
    color: var(--muted);
    font-weight: 450;
    margin-left: auto;
  }
  .heading {
    justify-content: space-between;
    margin: 30px 0 16px;
  }
  .heading p {
    font-family: var(--mono);
  }
  button {
    min-width: 140px;
  }
  .reading {
    margin-bottom: 14px;
  }
  strong {
    font-size: 28px;
    letter-spacing: -0.04em;
  }
  .reading span {
    border-radius: 20px;
    padding: 5px 12px;
    font-weight: 600;
    background: #d7f6e9;
    color: #08634c;
  }
  .reading .alert {
    background: #ffdfd5;
    color: #982d15;
  }
</style>
