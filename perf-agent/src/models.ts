import { z } from 'zod';
import { agentEnvironment } from './agent.ts';
import type { Config } from './config.ts';
import { AppServer, type Rpc } from './rpc.ts';

const modelPage = z.object({
  data: z.array(
    z.object({
      model: z.string().min(1),
      displayName: z.string(),
      hidden: z.boolean().optional(),
      isDefault: z.boolean(),
      supportedReasoningEfforts: z.array(z.object({ reasoningEffort: z.string().min(1) })),
      defaultReasoningEffort: z.string().nullish(),
      additionalSpeedTiers: z.array(z.string()).nullish(),
      serviceTiers: z
        .array(z.object({ id: z.string(), name: z.string(), description: z.string().nullish() }))
        .nullish(),
    })
  ),
  nextCursor: z.string().nullish(),
});

export async function readModels(rpc: Pick<Rpc, 'request'>) {
  const models = [];
  let cursor: string | null | undefined;
  do {
    const page = modelPage.parse(await rpc.request('model/list', { cursor }));
    for (const m of page.data) {
      if (m.hidden) continue;
      // Older app-servers advertise Fast by name instead of its wire tier.
      const tiers = m.serviceTiers?.length
        ? m.serviceTiers
        : m.additionalSpeedTiers?.includes('fast')
          ? [{ id: 'priority', name: 'Fast' }]
          : [];
      models.push({
        model: m.model,
        name: m.displayName,
        isDefault: m.isDefault,
        efforts: m.supportedReasoningEfforts.map((e) => e.reasoningEffort),
        defaultEffort: m.defaultReasoningEffort,
        tiers: tiers.filter((t) => t.id !== 'default'),
      });
    }
    cursor = page.nextCursor;
  } while (cursor);
  if (!models.length) throw new Error('Codex returned no available models');
  return models;
}

export type ModelOption = Awaited<ReturnType<typeof readModels>>[number];

export async function listModels() {
  const rpc = new AppServer([], agentEnvironment());
  try {
    await rpc.initialize();
    return await readModels(rpc);
  } finally {
    await rpc.stop();
  }
}

export function validateSelection(cfg: Config, models: ModelOption[]) {
  const selected = models.find((m) => (cfg.model === null ? m.isDefault : m.model === cfg.model));
  if (!selected && cfg.model !== null) throw new Error('Unknown Codex model');
  if (cfg.effort && !selected?.efforts.includes(cfg.effort))
    throw new Error('Unsupported reasoning effort for this model');
  if (
    cfg.serviceTier &&
    cfg.serviceTier !== 'default' &&
    !selected?.tiers.some((t) => t.id === cfg.serviceTier)
  )
    throw new Error('Unsupported speed for this model');
}
