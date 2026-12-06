<script lang="ts">
  import { onDestroy } from 'svelte';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { Search, SlidersHorizontal, RotateCcw, Plus } from '@lucide/svelte';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import FilterDialog from '#lib/components/shared/FilterDialog.svelte';
  import Metrics from '#lib/components/shared/Metrics.svelte';
  import Pagination from '#lib/components/shared/Pagination.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import { api } from '#lib/api/client.js';
  import { resource } from '#lib/state/resource.svelte.js';
  import { money, number, date } from '#lib/utils/format.js';
  import type { Query } from '#lib/types.js';
  const data = resource<Awaited<ReturnType<typeof api.history.list>>>();
  let filters = $derived(Object.fromEntries(page.url.searchParams));
  let filterOpen = $state(false);
  let timer: ReturnType<typeof setTimeout>;
  function update(q: Query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...filters, ...q }))
      if (v !== null && v !== undefined && v !== '') params.set(k, String(v));
    goto('/history?' + params, { reset: false });
  }
  function search(value: string) {
    clearTimeout(timer);
    timer = setTimeout(() => update({ q: value, page: 1 }), 350);
  }
  function reload() {
    data.load((signal) => api.history.list(filters, signal));
  }
  $effect(() => {
    const q = filters;
    data.load((signal) => api.history.list(q, signal));
    return () => data.abort();
  });
  onDestroy(() => clearTimeout(timer));
</script>

<PageHeader
  title="Riwayat Prediksi"
  description="Hasil estimasi yang tersimpan, beserta snapshot kendaraan dan versi model."
>
  <Button class="av-btn" href="/prediction"><Plus />Buat Prediksi</Button>
</PageHeader>
{#if data.data && !data.loading && !data.error}<Metrics
    items={[
      {
        label: 'Prediksi tersimpan',
        value: number(data.data.pagination.total),
        hint: 'Seluruh hasil filter',
      },
      { label: 'Rata-rata estimasi', value: money(data.data.summary.average_prediction) },
      { label: 'Estimasi minimum', value: money(data.data.summary.minimum_prediction) },
      { label: 'Estimasi maksimum', value: money(data.data.summary.maximum_prediction) },
    ]}
  />{/if}
<div class="toolbar">
  <div class="search">
    <Search /><input
      type="search"
      aria-label="Cari riwayat"
      placeholder="Cari kode, merek, atau model…"
      maxlength={160}
      value={filters.q ?? ''}
      oninput={(e) => search(e.currentTarget.value)}
    />
  </div>
  <Button variant="outline" class="av-btn" onclick={() => (filterOpen = true)}>
    <SlidersHorizontal />Filter riwayat
  </Button>{#if Object.keys(filters).length}<Button
      variant="ghost"
      class="av-btn"
      onclick={() => goto('/history')}
    >
      <RotateCcw />Reset
    </Button>{/if}
</div>
<Feedback loading={data.loading} error={data.error} retry={reload}>
  {#if data.data}<section class="panel">
      <Feedback
        empty={!data.data.data.length}
        title={Object.keys(filters).length
          ? 'Tidak ada riwayat yang sesuai filter.'
          : 'Belum ada riwayat prediksi.'}
        description="Riwayat ditampilkan setelah hasil prediksi berhasil disimpan di MySQL."
      >
        {#if !data.data.data.length}<Button class="av-btn" href="/prediction">
            Buat Prediksi
          </Button>{:else}<div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Kendaraan / kode</th><th>Waktu prediksi</th><th class="numeric">
                    Estimasi harga
                  </th><th class="numeric">Penawaran</th><th>Versi model</th><th>
                    <span class="sr-only">Aksi</span>
                  </th>
                </tr>
              </thead><tbody>
                {#each data.data.data as row}<tr>
                    <td>
                      <a
                        class="cell-main text-link"
                        href={`/history/${row.id}?from=${encodeURIComponent(page.url.search)}`}
                      >
                        {row.input_data.brand}
                        {row.input_data.model}
                      </a>
                      <div class="cell-sub" title={row.prediction_code}>
                        {row.prediction_code.slice(0, 17)}…
                      </div>
                    </td><td>{date(row.created_at)}</td><td class="numeric">
                      {money(row.predicted_price)}
                    </td><td class="numeric">{money(row.offered_price)}</td><td class="small muted">
                      {row.result_metadata.model.version}
                    </td><td>
                      <a
                        class="text-link"
                        href={`/history/${row.id}?from=${encodeURIComponent(page.url.search)}`}
                      >
                        Detail
                      </a>
                    </td>
                  </tr>{/each}
              </tbody>
            </table>
          </div>{/if}
      </Feedback><Pagination data={data.data.pagination} onchange={(p) => update({ page: p })} />
    </section>
    <p class="small muted section-space">
      Riwayat bersifat global untuk aplikasi. Waktu ditampilkan mengikuti zona perangkat.
    </p>{/if}
</Feedback>
<FilterDialog bind:open={filterOpen} value={filters} kind="history" onapply={update} />
