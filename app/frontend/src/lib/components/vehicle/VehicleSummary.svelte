<script lang="ts">
  import type { Draft } from '#lib/types.js';
  import { number } from '#lib/utils/format.js';
  let { vehicle }: { vehicle: Draft } = $props();
</script>

<div>
  <div class="vehicle-line">{vehicle.brand || 'Kendaraan belum dipilih'} {vehicle.model || ''}</div>
  <div class="vehicle-facts">
    {[
      vehicle.production_year,
      vehicle.transmission,
      typeof vehicle.mileage === 'number' ? `${number(vehicle.mileage)} km` : null,
      vehicle.location,
    ]
      .filter(Boolean)
      .join(' · ') || 'Lengkapi spesifikasi untuk memulai estimasi.'}
  </div>
</div>
