<script lang="ts">
  import { Plus, Copy, Trash2 } from '@lucide/svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import { Input } from '#lib/components/ui/input/index.js';
  import VehicleForm from './VehicleForm.svelte';
  import { appState } from '#lib/state/app.svelte.js';
  import type { Draft } from '#lib/types.js';
  let {
    cars = $bindable([]),
    active = $bindable(0),
    errors = {},
    limit,
    disabled = false,
  }: {
    cars: { name: string; vehicle: Draft }[];
    active: number;
    errors?: Record<number, Record<string, string>>;
    limit: number;
    disabled?: boolean;
  } = $props();
  function add(copy = false) {
    if (cars.length >= limit) return;
    cars = [
      ...cars,
      { name: `Kendaraan ${cars.length + 1}`, vehicle: copy ? { ...cars[active].vehicle } : {} },
    ];
    active = cars.length - 1;
  }
  function remove() {
    if (cars.length === 1) return;
    cars = cars.filter((_, i) => i !== active);
    active = Math.min(active, cars.length - 1);
  }
</script>

<div class="panel-tabs" aria-label="Pilih kendaraan">
  {#each cars as car, i}<button
      type="button"
      class:selected={active === i}
      onclick={() => (active = i)}
      {disabled}
    >
      {car.name}{#if Object.keys(errors[i] ?? {}).length}<span class="bad"> · Periksa</span>{/if}
    </button>{/each}
</div>
<div class="inline-actions" style="margin-bottom:22px">
  <Button
    class="av-btn"
    variant="outline"
    onclick={() => add()}
    disabled={disabled || cars.length >= limit}
  >
    <Plus />Tambah
  </Button><Button
    class="av-btn"
    variant="outline"
    onclick={() => add(true)}
    disabled={disabled || cars.length >= limit}
  >
    <Copy />Duplikat
  </Button><Button
    class="av-btn"
    variant="ghost"
    onclick={remove}
    disabled={disabled || cars.length === 1}
  >
    <Trash2 />Hapus
  </Button><span class="small muted">{cars.length}/{limit} kendaraan</span>
</div>
{#if cars[active]}<div class="field" style="margin-bottom:20px">
    <label for="vehicle-name">Nama pembeda kendaraan</label><Input
      id="vehicle-name"
      bind:value={cars[active].name}
      {disabled}
    />
  </div>
  <VehicleForm
    bind:value={cars[active].vehicle}
    errors={errors[active]}
    prefix={`queue-${active}`}
    {disabled}
  /><Button
    class="av-btn"
    variant="outline"
    {disabled}
    onclick={() => {
      if (appState.metadata) cars[active].vehicle = { ...appState.metadata.examples.request };
    }}
  >
    Gunakan Contoh
  </Button>{/if}
