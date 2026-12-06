<script lang="ts">
  import { appState } from '#lib/state/app.svelte.js';
  import VehicleField from './VehicleField.svelte';
  import { Input } from '#lib/components/ui/input/index.js';
  import type { Draft } from '#lib/types.js';
  let {
    value = $bindable({}),
    errors = {},
    prefix = 'vehicle',
    disabled = false,
    offer = true,
  }: {
    value: Draft;
    errors?: Record<string, string>;
    prefix?: string;
    disabled?: boolean;
    offer?: boolean;
  } = $props();
  const groups: Record<string, string> = {
    identitas: 'Identitas kendaraan',
    pemakaian: 'Pemakaian kendaraan',
    perlengkapan: 'Perlengkapan kendaraan',
  };
</script>

{#if appState.metadata}{#each Object.entries(appState.metadata.groups) as [group, names]}<fieldset
      class="form-section"
      {disabled}
    >
      <legend>{groups[group] ?? group}</legend>
      <div class="fields">
        {#each names as name}{@const f = appState.metadata.features.find(
            (item) => item.name === name,
          )}{#if f}<VehicleField
              feature={f}
              bind:value={value[name]}
              id={`${prefix}-${name}`}
              error={errors[name]}
              options={name === 'model'
                ? (appState.metadata.brand_models[String(value.brand)] ?? [])
                : undefined}
              disabled={disabled || (name === 'model' && !value.brand)}
              onchange={name === 'brand'
                ? () => {
                    value.model = undefined;
                  }
                : undefined}
            />{/if}{/each}
      </div>
    </fieldset>{/each}
  {#if offer}<fieldset class="form-section" {disabled}>
      <legend>Informasi penawaran</legend>
      <div class="field">
        <label for={`${prefix}-offered_price`}>
          Harga penawaran <span class="muted">(opsional)</span>
        </label><Input
          id={`${prefix}-offered_price`}
          type="number"
          min="1"
          step="1"
          value={value.offered_price ?? ''}
          placeholder="Harga dalam Rupiah"
          aria-invalid={!!errors.offered_price}
          oninput={(e) =>
            (value.offered_price =
              e.currentTarget.value === '' ? undefined : Number(e.currentTarget.value))}
        />{#if errors.offered_price}<p class="field-error">{errors.offered_price}</p>{/if}
        <p class="field-hint">Untuk dibandingkan setelah estimasi. Bukan fitur model.</p>
      </div>
    </fieldset>{/if}{/if}
