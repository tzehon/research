import { test } from 'node:test';
import assert from 'node:assert/strict';
import { latencyChart } from '../web/chart.ts';
import type { Sample } from '../src/metrics.ts';

const sample = (at: number, deployment = 'one'): Sample => ({
  at,
  deployment,
  p95Ms: 50,
  quality: 'healthy',
  ageSeconds: 1,
  count: 200,
  rps: 8,
  errorRate: 0,
  windowSeconds: 30,
});

test('the plot breaks across telemetry gaps, unavailable points and deployments', () => {
  const history: Sample[] = [
    sample(0),
    sample(3000),
    { ...sample(6000), quality: 'unavailable', p95Ms: 5000 },
    sample(9000),
    { ...sample(12000), p95Ms: null },
    sample(15000),
    sample(30000),
    sample(33000, 'two'),
  ];
  const chart = latencyChart(history, [], 180, 3, 800);
  assert.deepEqual(
    chart.segments.map((s) => s.map((p) => p.at)),
    [[0, 3000], [9000], [15000], [30000], [33000]]
  );
  assert.ok(chart.ticks.at(-1)! > 180 && chart.ticks.at(-1)! < 5000);
  assert.equal(latencyChart([], [], 180, 3, 240).markers.length, 0);
});

test('nearby events keep separate labels, exact anchors and a narrow-screen key', () => {
  const history = [sample(1000), sample(120000)];
  const events = [
    { id: 1, kind: 'deployment', at: 900, data: {} },
    { id: 2, kind: 'deployment', at: 119999, data: { change: 'regression' } },
    { id: 3, kind: 'incident', at: 120100, data: {} },
    { id: 4, kind: 'phase', at: 120101, data: {} },
    { id: 5, kind: 'deployment', at: 120200, data: { change: 'candidate' } },
    { id: 6, kind: 'recovery', at: 120300, data: {} },
  ];
  for (const width of [260, 800]) {
    const { markers, compact, right } = latencyChart(history, events, 180, 3, width);
    assert.deepEqual(
      markers.map((m) => m.label),
      ['Regression deployed', 'Incident opened', 'Candidate deployed', 'Recovery confirmed']
    );
    assert.equal(compact, width === 260);
    assert.equal(markers.at(-1)!.point, right);
    for (const [index, marker] of markers.entries()) {
      assert.ok(marker.center > 0 && marker.center < width);
      if (index) assert.ok(marker.center - markers[index - 1].center >= (compact ? 32 : 157));
    }
  }
});
