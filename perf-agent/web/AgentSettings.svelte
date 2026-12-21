<script lang="ts">
  import { onMount } from 'svelte';
  import type { Config } from '../src/config.ts';
  import type { ModelOption } from '../src/models.ts';

  type Selection = Pick<Config, 'model' | 'effort' | 'serviceTier'>;
  export let config: Selection;
  export let saved: boolean;
  export let locked: boolean;
  export let pending: boolean;
  export let apply: (selection: Selection) => void;

  let models: ModelOption[] = [];
  let error = '';
  let model = config.model ?? '';
  let effort = config.effort ?? '';
  let tier = config.serviceTier ?? '';
  $: defaultModel = models.find((m) => m.isDefault);
  $: selected = model ? models.find((m) => m.model === model) : defaultModel;
  $: changed =
    model !== (config.model ?? '') ||
    effort !== (config.effort ?? '') ||
    tier !== (config.serviceTier ?? '');
  $: speed = selected?.tiers.find((t) => t.id === tier);
  $: unavailable =
    (model && !selected) ||
    (effort && !selected?.efforts.includes(effort)) ||
    (tier && tier !== 'default' && !speed);

  async function load() {
    error = '';
    try {
      const response = await fetch('/api/models');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      models = data;
    } catch (e) {
      error = String(e);
    }
  }
  onMount(() => {
    if (!saved && !locked) void load();
  });
</script>

<section class="panel agent-settings" aria-label="Codex settings">
  <div>
    <h2>Codex settings</h2>
    {#if saved || locked || !models.length}
      <p>
        Model · {model || 'Codex default'} &nbsp; Effort · {effort || 'Default'} &nbsp; Speed · {tier ===
        'priority'
          ? 'Fast'
          : tier === 'default'
            ? 'Standard'
            : tier || 'Default'}
      </p>
    {:else}
      <p>{changed ? 'Apply changes before the next incident.' : 'For investigation and fixing.'}</p>
    {/if}
  </div>
  {#if saved}
    <p>Saved run</p>
  {:else if locked}
    <p>Locked until recovery or reset.</p>
  {:else if error}
    <p role="alert">Couldn’t load Codex models. {error}</p>
    <button onclick={load}>Retry</button>
  {:else if !models.length}
    <p role="status">Loading models…</p>
  {:else}
    <form
      onsubmit={(event) => {
        event.preventDefault();
        apply({ model: model || null, effort: effort || null, serviceTier: tier || null });
      }}
    >
      <label
        >Model
        <select
          disabled={pending}
          bind:value={model}
          onchange={() => {
            effort = '';
            tier = '';
          }}
        >
          <option value="">Default{defaultModel ? ' · ' + defaultModel.name : ''}</option>
          {#if model && !selected}<option value={model} disabled>{model} (unavailable)</option>{/if}
          {#each models as m}<option value={m.model}>{m.name}</option>{/each}
        </select>
      </label>
      <label
        >Reasoning effort
        <select disabled={pending || !selected?.efforts.length} bind:value={effort}>
          <option value=""
            >Default{selected?.defaultEffort ? ' · ' + selected.defaultEffort : ''}</option
          >
          {#if effort && !selected?.efforts.includes(effort)}<option value={effort} disabled
              >{effort} (unavailable)</option
            >{/if}
          {#each selected?.efforts ?? [] as value}<option {value}>{value}</option>{/each}
        </select>
      </label>
      <label
        >Speed
        <select disabled={pending} bind:value={tier}>
          <option value="">Default</option>
          <option value="default">Standard</option>
          {#if tier && tier !== 'default' && !speed}<option value={tier} disabled
              >{tier} (unavailable)</option
            >{/if}
          {#each selected?.tiers ?? [] as t}<option value={t.id}>{t.name}</option>{/each}
        </select>
      </label>
      <button class="primary" disabled={pending || !changed || !!unavailable}>Apply</button>
      {#if speed?.description}<p>{speed.description}</p>{/if}
    </form>
  {/if}
</section>

<style>
  .agent-settings,
  form {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
    justify-content: space-between;
  }
  form {
    align-items: end;
    gap: 12px;
    flex: 1 1 540px;
    max-width: 760px;
    min-width: 0;
  }
  label {
    display: grid;
    gap: 6px;
    flex: 1 1 130px;
    min-width: 0;
    font-size: 12px;
    font-weight: 550;
  }
  label:first-child {
    flex: 1.5 1 190px;
  }
  select {
    font: inherit;
    font-weight: 400;
    font-size: 14px;
    color: var(--ink);
    background: white;
    border: 1px solid var(--line);
    border-radius: 8px;
    padding: 10px;
    height: 40px;
    width: 100%;
    min-width: 0;
  }
  p {
    margin: 5px 0 0;
    overflow-wrap: anywhere;
  }
  form p {
    flex-basis: 100%;
    margin: 0;
    text-align: right;
  }
</style>
