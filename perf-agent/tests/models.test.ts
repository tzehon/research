import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AgentSession } from '../src/agent.ts';
import { config } from '../src/config.ts';
import { Controller } from '../src/controller.ts';
import { readModels } from '../src/models.ts';
import { Store } from '../src/state.ts';

const base = {
  model: 'basic',
  displayName: 'Basic',
  isDefault: true,
  supportedReasoningEfforts: [{ reasoningEffort: 'low' }],
};
const advanced = {
  model: 'advanced',
  displayName: 'Advanced',
  isDefault: false,
  supportedReasoningEfforts: [{ reasoningEffort: 'high' }],
  serviceTiers: [{ id: 'priority', name: 'Fast', description: 'Increased usage' }],
};

test('model discovery follows cursors, skips hidden models and supports legacy Fast', async () => {
  const models = await readModels({
    async request(method, params) {
      assert.equal(method, 'model/list');
      if ((params as { cursor?: string }).cursor === 'next') return { data: [advanced] };
      return {
        data: [
          { ...base, additionalSpeedTiers: ['fast'] },
          { ...advanced, hidden: true },
        ],
        nextCursor: 'next',
      };
    },
  });
  assert.deepEqual(
    models.map((m) => m.model),
    ['basic', 'advanced']
  );
  assert.deepEqual(models[0].tiers, [{ id: 'priority', name: 'Fast' }]);
  assert.deepEqual(models[1].tiers, advanced.serviceTiers);
  assert.deepEqual(models[1].efforts, ['high']);
});

test('Codex settings persist independently of threshold updates and lock during an incident', async (t) => {
  const c = Object.create(Controller.prototype) as Controller;
  c.store = new Store(':memory:');
  t.after(() => c.store.close());
  c.cfg = config();
  c.agent = new AgentSession(c.store, c.cfg, { mode: 'telemetry-only' });
  c.models = () =>
    readModels({
      async request() {
        return { data: [base, advanced] };
      },
    });
  const selection = { model: 'advanced', effort: 'high', serviceTier: 'priority' };
  await c.action('settings', { thresholdMs: 250 });
  const alert = { latched: false, since: 123, cooldownUntil: 456 };
  c.store.set('alert', alert);
  await c.action('settings', selection);
  assert.deepEqual(c.store.get('alert', null), alert);
  assert.equal(c.agent.cfg, c.cfg);
  assert.equal(c.cfg.thresholdMs, 250);
  await c.action('settings', { thresholdMs: 300 });
  assert.deepEqual(c.store.get('settings', {}), { ...selection, thresholdMs: 300 });
  for (const patch of [
    { model: 'missing' },
    { effort: 'low' },
    { serviceTier: 'other' },
    { targetRemote: null },
    {},
  ])
    await assert.rejects(c.action('settings', patch));
  assert.deepEqual(c.store.get('settings', {}), { ...selection, thresholdMs: 300 });
  await c.action('settings', { model: null, effort: 'low', serviceTier: 'default' });
  await assert.rejects(c.action('settings', { serviceTier: 'priority' }), /speed/);
  c.store.create({
    id: 'open',
    deployment: 'test',
    phase: 'Blocked',
    created: 1,
    revision: 'test',
    attempts: 1,
    tokens: 0,
    deadline: 1000,
  });
  await assert.rejects(c.action('settings', selection), /locked/);
  assert.equal(c.agent.cfg.model, null);
});
