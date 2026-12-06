<script lang="ts">
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { SlidersHorizontal, RotateCcw, Plus } from '@lucide/svelte';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Metrics from '#lib/components/shared/Metrics.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import Tabs from '#lib/components/shared/Tabs.svelte';
  import FilterDialog from '#lib/components/shared/FilterDialog.svelte';
  import BaseChart from '#lib/components/charts/BaseChart.svelte';
  import { histogram, bars, scatter, heatmap } from '#lib/components/charts/options.js';
  import { Button } from '#lib/components/ui/button/index.js';
  import { api } from '#lib/api/client.js';
  import { resource } from '#lib/state/resource.svelte.js';
  import { money, number } from '#lib/utils/format.js';
  import type { Query } from '#lib/types.js';
  const data = resource<Awaited<ReturnType<typeof load>>>();
  const category = resource<Awaited<ReturnType<typeof api.analytics.distributions>>>();
  let advanced = $state('mileage');
  let filterOpen = $state(false);
  let filters = $derived(Object.fromEntries(page.url.searchParams));
  async function load(q: Query, signal: AbortSignal) {
    const [summary, distribution, relationships] = await Promise.all([
      api.analytics.summary(q, signal),
      api.analytics.distributions({ ...q, group_by: 'brand', limit: 100 }, signal),
      api.analytics.relationships(q, signal),
    ]);
    return {
      summary: summary.data,
      distribution: distribution.data,
      relationships: relationships.data,
    };
  }
  function reload() {
    data.load((signal) => load(filters, signal));
  }
  function apply(q: Query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(q))
      if (v !== null && v !== undefined && v !== '') params.set(k, String(v));
    goto('/?' + params, { reset: false });
  }
  $effect(() => {
    const q = filters;
    data.load((signal) => load(q, signal));
    return () => data.abort();
  });
  $effect(() => {
    const view = advanced;
    const q = filters;
    if (view === 'year' || view === 'brand')
      category.load((signal) =>
        api.analytics.distributions(
          { ...q, group_by: view === 'year' ? 'production_year' : 'brand', limit: 100 },
          signal,
        ),
      );
    return () => category.abort();
  });
</script>

<PageHeader
  title="Dashboard"
  description="Ringkasan karakteristik dan harga kendaraan berdasarkan data historis."
>
  <Button href="/prediction" class="av-btn"><Plus size={15} />Prediksi Harga</Button>
</PageHeader>
<div class="toolbar">
  <span class="tag">Listing historis</span>{#if Object.keys(filters).length}<span
      class="small muted"
    >
      Filter aktif
    </span><Button class="av-btn" variant="ghost" onclick={() => goto('/')}>
      <RotateCcw size={14} />Reset
    </Button>{/if}
  <div style="margin-left:auto">
    <Button class="av-btn" variant="outline" onclick={() => (filterOpen = true)}>
      <SlidersHorizontal size={14} />Filter data
    </Button>
  </div>
</div>
<Feedback loading={data.loading} error={data.error} retry={reload}>
  {#if data.data}{@const d = data.data}{@const s = d.summary}<Metrics
      items={[
        {
          label: 'Kendaraan historis',
          value: number(s.total_cars),
          hint: `${number(s.brands)} merek · ${number(s.models)} varian`,
        },
        { label: 'Rata-rata harga', value: money(s.average_price), hint: 'Seluruh hasil filter' },
        { label: 'Median harga', value: money(s.median_price), hint: 'Titik tengah harga listing' },
        {
          label: 'Rentang harga',
          value: `${money(s.minimum_price)} – ${money(s.maximum_price)}`,
          hint: 'Minimum hingga maksimum',
          small: true,
        },
      ]}
    />
    <Feedback
      empty={s.total_cars === 0}
      title="Tidak ada kendaraan yang sesuai filter."
      description="Perluas rentang atau kosongkan filter untuk melihat data historis."
    >
      {#if s.total_cars}<div class="dashboard-charts">
          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Distribusi harga kendaraan</h2>
                <p>{number(s.total_cars)} observasi · Harga penawaran dalam Rupiah</p>
              </div>
            </div>
            <div class="chart-wrap">
              <BaseChart
                options={histogram(d.distribution.price_distribution)}
                label="Histogram distribusi harga kendaraan historis"
                height={310}
              />
            </div>
            <p class="chart-caption">Frekuensi kendaraan pada setiap interval harga.</p>
          </section>
          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Harga menurut merek</h2>
                <p>Rata-rata harga · Maksimum 10 merek ditampilkan</p>
              </div>
            </div>
            <div class="chart-wrap">
              <BaseChart
                options={bars(d.distribution.groups)}
                label="Rata-rata harga historis berdasarkan merek"
                height={310}
              />
            </div>
            <p class="chart-caption">Komposisi model dan tahun memengaruhi perbedaan harga.</p>
          </section>
        </div>
        <section class="section-space">
          <div class="section-head">
            <div>
              <h2>Melihat data lebih dekat</h2>
              <p class="small muted">Hubungan dan komposisi kendaraan dalam dataset.</p>
            </div>
          </div>
          <Tabs
            bind:value={advanced}
            items={[
              { value: 'mileage', label: 'Jarak tempuh' },
              { value: 'year', label: 'Tahun produksi' },
              { value: 'brand', label: 'Komposisi merek' },
              { value: 'correlation', label: 'Korelasi' },
            ]}
          >
            <div class="grid-2">
              <div class="panel panel-padding">
                {#if advanced === 'mileage'}<BaseChart
                    options={scatter(d.relationships.scatter.points)}
                    label="Hubungan jarak tempuh dengan harga"
                  />{:else if advanced === 'correlation'}<BaseChart
                    options={heatmap(d.relationships.correlations)}
                    label="Korelasi numerik tahun produksi, kilometer dan harga"
                  />{:else}<Feedback
                    loading={category.loading}
                    error={category.error}
                    retry={() =>
                      category.load((signal) =>
                        api.analytics.distributions(
                          {
                            ...filters,
                            group_by: advanced === 'year' ? 'production_year' : 'brand',
                            limit: 100,
                          },
                          signal,
                        ),
                      )}
                  >
                    {#if category.data}<BaseChart
                        options={bars(category.data.data.groups, 'count')}
                        label={advanced === 'year'
                          ? 'Jumlah kendaraan berdasarkan tahun produksi'
                          : 'Jumlah kendaraan berdasarkan merek'}
                      />{/if}
                  </Feedback>{/if}
              </div>
              <div class="panel panel-padding">
                <div class="eyebrow">Catatan analisis</div>
                <h2 style="margin:10px 0 17px">Konteks di balik angka</h2>
                {#if s.most_listed_brands[0]}<p class="prose">
                    <strong>{s.most_listed_brands[0].category}</strong> memiliki listing terbanyak
                    pada hasil filter, sebanyak
                    <strong>{number(s.most_listed_brands[0].count)}</strong> kendaraan.
                  </p>{/if}
                <div class="divider"></div>
                <p class="prose">
                  Rata-rata jarak tempuh {number(s.average_mileage)} km. Tahun produksi mencakup {s.year_min}–{s.year_max}.
                </p>
                <div class="notice section-space">
                  Tahun produksi menunjukkan kelompok kendaraan, bukan waktu pencatatan harga. Data
                  ini tidak menggambarkan pergerakan pasar real-time.
                </div>
              </div>
            </div>
          </Tabs>
        </section>{/if}
    </Feedback>{/if}
</Feedback>
<FilterDialog bind:open={filterOpen} value={filters} onapply={apply} />
