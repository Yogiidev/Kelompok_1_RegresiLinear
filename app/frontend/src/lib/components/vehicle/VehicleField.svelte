<script lang="ts">
  import * as Popover from '#lib/components/ui/popover/index.js';
  import * as Command from '#lib/components/ui/command/index.js';
  import { Input } from '#lib/components/ui/input/index.js';
  import { Check, ChevronDown } from '@lucide/svelte';
  import type { Feature } from '#lib/types.js';
  import { labels, number } from '#lib/utils/format.js';
  let {
    feature,
    value = $bindable(),
    options,
    error = '',
    id,
    disabled = false,
    onchange,
  }: {
    feature: Feature;
    value?: string | number | null;
    options?: (string | number)[];
    error?: string;
    id: string;
    disabled?: boolean;
    onchange?: (value: string | number | undefined) => void;
  } = $props();
  let open = $state(false);
  let choices = $derived(options ?? feature.options);
  let label = $derived(labels[feature.name] ?? feature.label);
  function change(v: string | number | undefined) {
    value = v;
    onchange?.(v);
    open = false;
  }
</script>

<div class="field">
  <label for={id}>
    {label}{#if !feature.required}<span class="muted"> (opsional)</span>{/if}
  </label>
  {#if feature.data_type === 'string'}<Popover.Root bind:open>
      <Popover.Trigger
        {id}
        role="combobox"
        aria-expanded={open}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : `${id}-hint`}
        class="field-control"
        {disabled}
      >
        <span class:muted={!value}>{value || `Pilih ${label.toLowerCase()}`}</span><ChevronDown />
      </Popover.Trigger><Popover.Content class="w-(--bits-popover-anchor-width) p-0" align="start">
        <Command.Root>
          <Command.Input placeholder={`Cari ${label.toLowerCase()}…`} /><Command.List>
            <Command.Empty>Tidak ada pilihan.</Command.Empty><Command.Group>
              {#each choices as option}<Command.Item
                  value={String(option)}
                  onSelect={() => change(option)}
                >
                  {option}{#if value === option}<Check size={14} class="ml-auto" />{/if}
                </Command.Item>{/each}
            </Command.Group>
          </Command.List>
        </Command.Root>
      </Popover.Content>
    </Popover.Root>
  {:else if choices.length}<select
      {id}
      value={value ?? ''}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      {disabled}
      onchange={(e) =>
        change(e.currentTarget.value === '' ? undefined : Number(e.currentTarget.value))}
    >
      <option value="" disabled>Pilih</option>{#each choices as option}<option value={option}>
          {option === 1 ? 'Ada' : 'Tidak ada'}
        </option>{/each}
    </select>
  {:else}<Input
      {id}
      type="number"
      step="1"
      min={feature.min_value ?? undefined}
      max={feature.max_value ?? undefined}
      value={value ?? ''}
      placeholder={feature.placeholder}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : `${id}-hint`}
      {disabled}
      oninput={(e) =>
        change(e.currentTarget.value === '' ? undefined : Number(e.currentTarget.value))}
    />{/if}
  {#if error}<p class="field-error" id={`${id}-error`}>
      {error}
    </p>{:else if !choices.length && feature.observed_min !== null}<p
      class="field-hint"
      id={`${id}-hint`}
    >
      Training: {feature.name === 'production_year'
        ? feature.observed_min
        : number(feature.observed_min)} s.d. {feature.name === 'production_year'
        ? feature.observed_max
        : number(feature.observed_max)}
      {feature.unit === 'km' ? 'km' : ''}
    </p>{:else if feature.name === 'model'}<p class="field-hint" id={`${id}-hint`}>
      Varian mengikuti merek yang dipilih.
    </p>{/if}
</div>
