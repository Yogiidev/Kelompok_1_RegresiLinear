<script lang="ts">
  import type { Benchmark } from '#lib/types.js';
  import { money, number, percent, position } from '#lib/utils/format.js';
  import BaseChart from '#lib/components/charts/BaseChart.svelte';
  import { histogram, scatter } from '#lib/components/charts/options.js';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import Tabs from '#lib/components/shared/Tabs.svelte';
  let {
    data,
    loading,
    error,
    retry,
  }: { data?: Benchmark | null; loading: boolean; error: string; retry: () => void } = $props();
  let view = $state('distribution');
</script>

<section class="panel">
  <div class="panel-head">
    <div>
      <h2>Posisi terhadap harga historis</h2>
      <p>Pembanding kendaraan dengan spesifikasi sejenis.</p>
    </div>
    {#if data}<span class="tag">{number(data.historical.count)} pembanding</span>{/if}
  </div>
  <div class="panel-padding">
    <Feedback {loading} {error} {retry}>
      {#if data}{#if data.historical.count}<p class="small muted">
            {data.criteria.brand}
            {data.criteria.model} · Toleransi tahun ±{data.criteria.year_tolerance}
          </p>
          <dl class="bench-stats">
            {#each [['Minimum', data.historical.minimum_price], ['Maksimum', data.historical.maximum_price], ['Rata-rata', data.historical.average_price], ['Median', data.historical.median_price]] as [label, value]}<div>
                <dt>{label}</dt>
                <dd>{money(value as number | null)}</dd>
              </div>{/each}
          </dl>
          {#if data.relative_position}<div class="notice">
              <strong>{position(data.relative_position.status)}</strong><br />Persentil empiris {percent(
                data.relative_position.percentile_rank,
              )} · Selisih terhadap median {money(data.relative_position.difference_from_median)} ({percent(
                data.relative_position.difference_percentage_from_median,
              )}). Persentil menunjukkan posisi dalam sampel, bukan confidence.
            </div>{/if}
          <div class="section-space">
            <Tabs
              bind:value={view}
              items={[
                { value: 'distribution', label: 'Distribusi harga' },
                { value: 'scatter', label: 'Jarak tempuh & harga' },
              ]}
            >
              {#if view === 'distribution'}<BaseChart
                  options={histogram(
                    data.visualization.price_distribution,
                    data.visualization.markers,
                  )}
                  label="Histogram harga historis dengan marker estimasi dan median"
                />{:else}<BaseChart
                  options={scatter(data.visualization.scatter.points)}
                  label="Scatter jarak tempuh dan harga kendaraan pembanding"
                />{/if}
            </Tabs>
          </div>
          <p class="small muted">
            Garis estimasi menunjukkan posisi harga pengguna. Rentang historis bukan interval
            kepercayaan model.
          </p>{:else}<Feedback
            empty
            title="Belum ada kendaraan pembanding."
            description="Estimasi tetap tersedia. Dataset belum memiliki kendaraan yang memenuhi kriteria pencocokan."
          />{/if}{#each data.warnings as warning}<p class="notice section-space">
            {warning}
          </p>{/each}{#if data.cars.length}<h3 class="section-space">Kendaraan sejenis</h3>
          <div class="table-wrap section-space">
            <table>
              <thead>
                <tr><th>Kendaraan</th><th class="numeric">Harga historis</th><th>Kedekatan</th></tr>
              </thead><tbody>
                {#each data.cars as car}<tr>
                    <td>
                      <a class="text-link" href={`/cars/${car.id}`}>{car.brand} {car.model}</a>
                      <div class="cell-sub">{car.production_year} · {number(car.mileage)} km</div>
                    </td><td class="numeric">{money(car.price)}</td><td class="small muted">
                      Selisih {car.similarity?.year_distance} tahun<br />{number(
                        car.similarity?.mileage_distance,
                      )} km
                    </td>
                  </tr>{/each}
              </tbody>
            </table>
          </div>{/if}{/if}
    </Feedback>
  </div>
</section>
