<script lang="ts">
  import { onDestroy } from 'svelte';
  import { page } from '$app/state';
  import { goto } from '$app/navigation';
  import { Search, SlidersHorizontal, RotateCcw } from '@lucide/svelte';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import FilterDialog from '#lib/components/shared/FilterDialog.svelte';
  import Pagination from '#lib/components/shared/Pagination.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import { api } from '#lib/api/client.js';
  import { resource } from '#lib/state/resource.svelte.js';
  import { money, number } from '#lib/utils/format.js';
  import type { Query } from '#lib/types.js';
  const data = resource<Awaited<ReturnType<typeof api.cars.list>>>();
  let filters = $derived(Object.fromEntries(page.url.searchParams));
  let filterOpen = $state(false);
  let timer: ReturnType<typeof setTimeout>;
  function update(q: Query) {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...filters, ...q }))
      if (v !== null && v !== undefined && v !== '') params.set(k, String(v));
    goto('/cars?' + params, { reset: false });
  }
  function search(value: string) {
    clearTimeout(timer);
    timer = setTimeout(() => update({ q: value, page: 1 }), 350);
  }
  function reload() {
    data.load((signal) => api.cars.list(filters, signal));
  }
  $effect(() => {
    const q = filters;
    data.load((signal) => api.cars.list(q, signal));
    return () => data.abort();
  });
  onDestroy(() => clearTimeout(timer));
</script>

<PageHeader
  title="Eksplorasi Mobil"
  description="Telusuri listing historis yang menjadi dasar estimasi dan analisis harga."
/>
<div class="toolbar">
  <div class="search">
    <Search /><input
      type="search"
      aria-label="Cari kendaraan"
      placeholder="Cari merek, model, atau lokasi…"
      maxlength={160}
      value={filters.q ?? ''}
      oninput={(e) => search(e.currentTarget.value)}
    />
  </div>
  <select
    aria-label="Urutkan berdasarkan"
    value={filters.sort_by ?? 'id'}
    onchange={(e) => update({ sort_by: e.currentTarget.value, page: 1 })}
  >
    {#each [['id', 'Urutan sumber'], ['price', 'Harga'], ['production_year', 'Tahun'], ['mileage', 'Jarak tempuh'], ['brand', 'Merek'], ['model', 'Model']] as [value, label]}<option
        {value}
      >
        {label}
      </option>{/each}
  </select><select
    aria-label="Arah urutan"
    value={filters.sort_order ?? 'asc'}
    onchange={(e) => update({ sort_order: e.currentTarget.value, page: 1 })}
  >
    <option value="asc">Menaik</option><option value="desc">Menurun</option>
  </select><Button variant="outline" class="av-btn" onclick={() => (filterOpen = true)}>
    <SlidersHorizontal />Filter
  </Button>{#if Object.keys(filters).length}<Button
      variant="ghost"
      class="av-btn"
      onclick={() => goto('/cars')}
    >
      <RotateCcw />Reset
    </Button>{/if}
</div>
<Feedback loading={data.loading} error={data.error} retry={reload}>
  {#if data.data}<p class="search-result-count">
      {number(data.data.pagination.total)} kendaraan ditemukan · Data listing historis
    </p>
    <section class="panel">
      <Feedback
        empty={!data.data.data.length}
        title="Tidak ada kendaraan yang sesuai filter."
        description="Gunakan kata pencarian lain atau perluas rentang atribut."
      >
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kendaraan</th><th>Tahun</th><th class="numeric">Jarak tempuh</th><th>
                  Transmisi
                </th><th>Lokasi</th><th class="numeric">Harga historis</th><th>
                  <span class="sr-only">Aksi</span>
                </th>
              </tr>
            </thead><tbody>
              {#each data.data.data as car}<tr>
                  <td>
                    <a
                      class="cell-main text-link"
                      href={`/cars/${car.id}?from=${encodeURIComponent(page.url.search)}`}
                    >
                      {car.brand}
                      {car.model}
                    </a>
                    <div class="cell-sub">Listing #{car.id}</div>
                  </td><td class="num">{car.production_year}</td><td class="numeric">
                    {number(car.mileage)} km
                  </td><td>{car.transmission}</td><td>{car.location}</td><td class="numeric">
                    {money(car.price)}
                  </td><td>
                    <a
                      class="text-link"
                      href={`/cars/${car.id}?from=${encodeURIComponent(page.url.search)}`}
                    >
                      Detail
                    </a>
                  </td>
                </tr>{/each}
            </tbody>
          </table>
        </div>
      </Feedback><Pagination data={data.data.pagination} onchange={(p) => update({ page: p })} />
    </section>{/if}
</Feedback>
<FilterDialog bind:open={filterOpen} value={filters} onapply={update} />
