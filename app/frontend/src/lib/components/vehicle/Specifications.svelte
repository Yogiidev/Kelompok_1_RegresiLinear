<script lang="ts">
  import type { Draft } from '#lib/types.js';
  import { appState } from '#lib/state/app.svelte.js';
  import { labels, number, money } from '#lib/utils/format.js';
  let { vehicle }: { vehicle: Draft } = $props();
  function display(key: string, v: Draft[string]) {
    const f = appState.metadata?.features.find((f) => f.name === key);
    if (v === null || v === undefined) return '-';
    if (key === 'price' || key === 'offered_price' || key === 'monthly_instalment')
      return money(Number(v));
    if (f?.options.length && f.data_type === 'integer') return v === 1 ? 'Ada' : 'Tidak ada';
    if (key === 'mileage') return `${number(Number(v))} km`;
    return String(v);
  }
</script>

<dl class="spec-list">
  {#each Object.entries(vehicle).filter(([key]) => !['source_record_hash', 'vehicle_group'].includes(key)) as [key, value]}<div>
      <dt>{labels[key] ?? key.replaceAll('_', ' ')}</dt>
      <dd>{display(key, value)}</dd>
    </div>{/each}
</dl>
