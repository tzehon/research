import type { Sample } from '../src/metrics.ts';

export type ChartEvent = {
  id: number;
  at: number;
  kind: string;
  data: { change?: string; revision?: string };
};
const names: Record<string, string> = {
  deployment: 'Deployed',
  incident: 'Incident opened',
  recovery: 'Recovery confirmed',
};

export function latencyChart(
  history: Sample[],
  events: ChartEvent[],
  threshold: number,
  pollSeconds: number,
  width: number
) {
  const first = history[0]?.at ?? 0;
  const visible = events.filter(
    (e) => history.length && Object.hasOwn(names, e.kind) && e.at >= first
  );
  // A deployment or alert can arrive between polls, after the most recent sample.
  const last = Math.max(history.at(-1)?.at ?? first, visible.at(-1)?.at ?? first);
  const left = width < 500 ? 36 : 48;
  const right = width - 10;
  const x = (at: number) => left + ((at - first) / Math.max(1, last - first)) * (right - left);

  const segments: Sample[][] = [];
  let previous: Sample | undefined;
  for (const sample of history) {
    if (sample.p95Ms === null || sample.quality === 'unavailable') {
      previous = undefined;
      continue;
    }
    if (
      !previous ||
      previous.deployment !== sample.deployment ||
      sample.at - previous.at > pollSeconds * 2500
    )
      segments.push([]);
    segments.at(-1)!.push(sample);
    previous = sample;
  }

  const peak = Math.max(threshold * 1.25, ...segments.flat().map((s) => s.p95Ms! * 1.08));
  const unit = 10 ** Math.floor(Math.log10(peak / 4));
  const step = Math.ceil(peak / 4 / unit) * unit;
  const ticks = Array.from({ length: 5 }, (_, i) => i * step);
  const intervals = Math.min(
    Math.max(1, Math.floor((right - left) / 145)),
    Math.floor((last - first) / 1000)
  );
  const times = Array.from(
    { length: intervals + 1 },
    (_, i) => first + ((last - first) * i) / Math.max(intervals, 1)
  );

  // Reserve a slot for each flag. Its leader still points to the exact event time
  // when nearby events force the labels apart. On small plots use a numbered key.
  const labelWidth = 157;
  const compact = visible.length * labelWidth > width;
  const crowded = visible.length * 26 > width;
  const slot = compact ? Math.min(32, width / visible.length) : labelWidth;
  let next = slot / 2;
  const markers = visible.map((event, index) => {
    const point = x(event.at);
    const center = Math.max(next, Math.min(point, width - slot * (visible.length - index - 0.5)));
    next = center + slot;
    const label =
      event.kind === 'deployment'
        ? event.data.change === 'regression'
          ? 'Regression deployed'
          : event.data.change === 'candidate'
            ? 'Candidate deployed'
            : `Deployed ${event.data.revision?.slice(0, 7) || ''}`.trim()
        : names[event.kind];
    return { ...event, label, point, center, number: index + 1 };
  });
  return { segments, x, first, last, left, right, ticks, times, markers, compact, crowded };
}
