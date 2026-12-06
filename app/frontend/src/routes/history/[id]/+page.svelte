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
  import { money, date, percent, position } from '#lib/utils/format.js';
  const data = resource<Awaited<ReturnType<typeof api.history.detail>>>();
  let back = $derived(
    '/history' +
      ((page.url.searchParams.get('from') ?? '').startsWith('?')
        ? page.url.searchParams.get('from')
        : ''),
  );
  $effect(() => {
    const id = page.params.id ?? '';
    data.load((signal) => api.history.detail(id, signal));
    return () => data.abort();
  });
  function carry(path: string) {
    if (data.data) {
      appState.draft = { ...data.data.data.input_data };
      goto(path);
    }
  }
</script>

<PageHeader
  title="Detail Riwayat"
  description="Snapshot hasil estimasi yang tersimpan pada saat prediksi dibuat."
>
  <Button class="av-btn" variant="outline" href={back}>Kembali ke Riwayat</Button>
</PageHeader>
<Feedback
  loading={data.loading}
  error={data.error}
  retry={() => data.load((signal) => api.history.detail(page.params.id ?? '', signal))}
>
  {#if data.data}{@const row = data.data.data}
    <div class="grid-2">
      <section class="price-result">
        <div class="result-label">Estimasi tersimpan</div>
        <h2 class="section-space">{row.input_data.brand} {row.input_data.model}</h2>
        <div class="price"><CountUp value={money(row.predicted_price)} /></div>
        <p class="small muted">{date(row.created_at)}</p>
        <div class="divider"></div>
        <dl class="spec-list">
          <div>
            <dt>Kode prediksi</dt>
            <dd class="small">{row.prediction_code}</dd>
          </div>
          <div>
            <dt>Versi model</dt>
            <dd>{row.result_metadata.model.version}</dd>
          </div>
          <div>
            <dt>Harga penawaran</dt>
            <dd>{money(row.offered_price)}</dd>
          </div>
          <div>
            <dt>Posisi penawaran</dt>
            <dd>{row.market_comparison_status ? position(row.market_comparison_status) : '-'}</dd>
          </div>
          {#if row.price_difference !== null}<div>
              <dt>Selisih penawaran</dt>
              <dd>{money(row.price_difference)} ({percent(row.price_difference_percentage)})</dd>
            </div>{/if}
        </dl>
        {#each row.result_metadata.warnings as warning}<p class="notice section-space">
            {warning}
          </p>{/each}
        <div class="inline-actions section-space">
          <Button class="av-btn" onclick={() => carry('/prediction')}>
            Gunakan untuk Prediksi Baru
          </Button><Button class="av-btn" variant="outline" onclick={() => carry('/comparison')}>
            Bandingkan
          </Button><Button class="av-btn" variant="outline" onclick={() => carry('/simulation')}>
            Simulasikan
          </Button>
        </div>
        <p class="small muted section-space">
          Prediksi ulang membuat hasil baru dan tidak menimpa snapshot ini.
        </p>
      </section>
      <section class="panel panel-padding">
        <h2 class="mb-6">Snapshot spesifikasi</h2>
        <Specifications vehicle={row.input_data} />
      </section>
    </div>{/if}
</Feedback>
