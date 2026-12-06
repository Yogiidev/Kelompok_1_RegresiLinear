<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import Specifications from '#lib/components/vehicle/Specifications.svelte';
  import CountUp from '#lib/components/shared/CountUp.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import { api } from '#lib/api/client.js';
  import { resource } from '#lib/state/resource.svelte.js';
  import { appState } from '#lib/state/app.svelte.js';
  import { validateVehicle } from '#lib/utils/vehicle.js';
  import { money, number } from '#lib/utils/format.js';
  const data = resource<Awaited<ReturnType<typeof api.cars.detail>>>();
  let back = $derived(
    '/cars' +
      ((page.url.searchParams.get('from') ?? '').startsWith('?')
        ? page.url.searchParams.get('from')
        : ''),
  );
  let valid = $derived(
    !!(
      data.data &&
      appState.metadata &&
      validateVehicle(data.data.data.source_data, appState.metadata).value
    ),
  );
  $effect(() => {
    const id = page.params.id ?? '';
    data.load((signal) => api.cars.detail(id, signal));
    return () => data.abort();
  });
  function carry(path: string) {
    if (data.data) {
      appState.draft = { ...data.data.data.source_data };
      goto(path);
    }
  }
</script>

<PageHeader
  title="Detail Kendaraan"
  description="Spesifikasi dan harga penawaran dari dataset historis."
>
  <Button class="av-btn" variant="outline" href={back}>Kembali ke Eksplorasi</Button>
</PageHeader>
<Feedback
  loading={data.loading}
  error={data.error}
  retry={() => data.load((signal) => api.cars.detail(page.params.id ?? '', signal))}
>
  {#if data.data}{@const car = data.data.data}
    <div class="grid-2">
      <section class="panel panel-padding">
        <h2>{car.brand} {car.model}</h2>
        <p class="small muted num">Listing historis #{car.id}</p>
        <p class="vehicle-facts">
          {car.production_year}, {number(car.mileage)} km, {car.transmission}, {car.location}
        </p>
        <div class="divider"></div>
        <p class="small muted">Harga historis</p>
        <div class="detail-price"><CountUp value={money(car.price)} /></div>
        <p class="notice section-space">
          Harga berasal dari listing dataset. Kendaraan ini bukan inventaris yang dijual oleh
          AutoValue.
        </p>
        <div class="inline-actions section-space">
          <Button class="av-btn" disabled={!valid} onclick={() => carry('/prediction')}>
            Prediksi Kendaraan Ini
          </Button><Button
            class="av-btn"
            variant="outline"
            disabled={!valid}
            onclick={() => carry('/comparison')}
          >
            Bandingkan
          </Button><Button
            class="av-btn"
            variant="outline"
            disabled={!valid}
            onclick={() => carry('/simulation')}
          >
            Simulasikan
          </Button>
        </div>
        {#if !valid}<p class="small muted section-space">
            Spesifikasi atau kategori belum memenuhi dukungan model aktif. Tinjau dan lengkapi input
            di form sebelum memprediksi.
          </p>
          <Button class="av-btn" variant="outline" onclick={() => carry('/prediction')}>
            Lengkapi di Form
          </Button>{/if}
      </section>
      <section class="panel panel-padding">
        <h2 class="mb-6">Spesifikasi dari sumber</h2>
        <Specifications vehicle={car.source_data} />
      </section>
    </div>{/if}
</Feedback>
