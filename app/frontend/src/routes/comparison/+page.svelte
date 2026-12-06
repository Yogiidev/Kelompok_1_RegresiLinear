<script lang="ts">
  import { onMount } from 'svelte';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import Tabs from '#lib/components/shared/Tabs.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import VehicleQueue from '#lib/components/vehicle/VehicleQueue.svelte';
  import VehicleForm from '#lib/components/vehicle/VehicleForm.svelte';
  import BaseChart from '#lib/components/charts/BaseChart.svelte';
  import { grouped } from '#lib/components/charts/options.js';
  import { appState, loadMetadata } from '#lib/state/app.svelte.js';
  import { api, ApiError, errorText } from '#lib/api/client.js';
  import { validateVehicle } from '#lib/utils/vehicle.js';
  import { money, number, percent, position, labels } from '#lib/utils/format.js';
  import type { Draft, Vehicle, Comparison } from '#lib/types.js';
  let mode = $state('vehicles');
  let cars = $state<{ name: string; vehicle: Draft }[]>([{ name: 'Kendaraan 1', vehicle: {} }]);
  let active = $state(0);
  let errors = $state<Record<number, Record<string, string>>>({});
  let error = $state('');
  let busy = $state(false);
  let result = $state<Comparison | null>(null);
  let names = $state<string[]>([]);
  onMount(() => {
    if (appState.draft) {
      cars[0].vehicle = { ...appState.draft };
      appState.draft = null;
    }
  });
  async function compare() {
    if (!appState.metadata || busy) return;
    error = '';
    errors = {};
    const selected = mode === 'offer' ? cars.slice(0, 1) : cars;
    if (mode === 'vehicles' && selected.length < 2) {
      error = 'Tambahkan setidaknya dua kendaraan untuk membandingkan spesifikasi.';
      return;
    }
    const inputs: Vehicle[] = [];
    selected.forEach((row, i) => {
      const checked = validateVehicle(row.vehicle, appState.metadata!);
      if (checked.value) inputs.push(checked.value);
      else errors[i] = checked.errors;
    });
    if (mode === 'offer' && !inputs[0]?.offered_price)
      errors[0] = { ...errors[0], offered_price: 'Isi harga penawaran untuk dibandingkan.' };
    const bad = Object.keys(errors);
    if (bad.length) {
      active = Number(bad[0]);
      error = 'Periksa input kendaraan yang ditandai.';
      return;
    }
    busy = true;
    try {
      const r = await api.comparison.run(inputs);
      result = r.data;
      names = selected.map((c) => c.name);
    } catch (e) {
      error = errorText(e);
      if (e instanceof ApiError) selected.forEach((_, i) => (errors[i] = e.fields(i)));
    } finally {
      busy = false;
    }
  }
</script>

<PageHeader
  title="Perbandingan Mobil"
  description="Bandingkan spesifikasi, estimasi, dan posisi harga penawaran dengan dasar yang sama."
/>
<Feedback
  loading={appState.metadataLoading && !appState.metadata}
  error={appState.metadataError}
  retry={loadMetadata}
>
  {#if appState.metadata}<Tabs
      bind:value={mode}
      items={[
        { value: 'vehicles', label: 'Perbandingan kendaraan' },
        { value: 'offer', label: 'Evaluasi penawaran' },
      ]}
    >
      <div class="grid-2">
        <section class="panel panel-padding">
          <h2 style="margin-bottom:20px">
            {mode === 'vehicles' ? 'Kendaraan pembanding' : 'Spesifikasi & penawaran'}
          </h2>
          <form
            novalidate
            onsubmit={(e) => {
              e.preventDefault();
              compare();
            }}
          >
            {#if mode === 'vehicles'}<VehicleQueue
                bind:cars
                bind:active
                {errors}
                limit={appState.metadata.limits.comparison}
                disabled={busy}
              />{:else}<div class="inline-actions" style="margin-bottom:20px">
                <Button
                  class="av-btn"
                  variant="outline"
                  disabled={busy}
                  onclick={() => {
                    if (appState.metadata)
                      cars[0].vehicle = { ...appState.metadata.examples.request };
                  }}
                >
                  Gunakan Contoh
                </Button>
              </div>
              <VehicleForm
                bind:value={cars[0].vehicle}
                errors={errors[0]}
                prefix="offer"
                disabled={busy}
              />{/if}{#if error}<div class="section-space"><Feedback {error} /></div>{/if}
            <div class="form-actions section-space">
              <Button type="submit" class="av-btn" disabled={busy}>
                {busy
                  ? 'Membandingkan…'
                  : mode === 'offer'
                    ? 'Evaluasi Penawaran'
                    : 'Bandingkan Kendaraan'}
              </Button>
            </div>
          </form>
        </section>
        <section class="panel panel-padding">
          <h2>Perbandingan estimasi</h2>
          <Feedback
            empty={!result}
            title="Perbandingan dengan dasar yang setara."
            description="Lengkapi kendaraan atau masukkan satu kendaraan beserta harga penawarannya."
          >
            {#if result}<BaseChart
                options={grouped(names, result.visualization.series)}
                label="Perbandingan harga estimasi dan penawaran kendaraan"
                height={330}
              />
              <div class="notice">{result.interpretation}</div>
              <dl class="bench-stats">
                <div>
                  <dt>Estimasi tertinggi</dt>
                  <dd>{names[result.highest_estimate_index]}</dd>
                </div>
                <div>
                  <dt>Estimasi terendah</dt>
                  <dd>{names[result.lowest_estimate_index]}</dd>
                </div>
              </dl>
              <p class="small muted">
                Harga lebih tinggi tidak menunjukkan kendaraan lebih baik. Kondisi fisik tidak
                dinilai oleh model.
              </p>{/if}
          </Feedback>
        </section>
      </div>
      {#if result}<section class="panel section-space">
          <div class="panel-head">
            <div>
              <h2>Spesifikasi & hasil perbandingan</h2>
              <p>
                Perbedaan spesifikasi diberi penanda lembut. Selisih kendaraan mengacu pada kolom
                pertama.
              </p>
            </div>
          </div>
          <div class="table-wrap section-space">
            <table class="comparison-table">
              <thead>
                <tr>
                  <th>Atribut</th>{#each result.cars as _, i}<th>{names[i]}</th>{/each}
                </tr>
              </thead><tbody>
                <tr>
                  <td>Estimasi harga</td>{#each result.cars as car}<td class="num">
                      <strong>{money(car.result.predicted_price)}</strong>
                    </td>{/each}
                </tr><tr>
                  <td>Harga penawaran</td>{#each result.cars as car}<td class="num">
                      {money(car.input.offered_price)}
                    </td>{/each}
                </tr><tr>
                  <td>Posisi penawaran</td>{#each result.cars as car}<td>
                      {car.result.market_comparison
                        ? position(car.result.market_comparison.status)
                        : '—'}
                    </td>{/each}
                </tr><tr>
                  <td>Selisih penawaran</td>{#each result.cars as car}<td>
                      {car.result.market_comparison
                        ? `${money(car.result.market_comparison.difference)} (${percent(car.result.market_comparison.difference_percentage)})`
                        : '—'}
                    </td>{/each}
                </tr><tr>
                  <td>Selisih dari kendaraan pertama</td>{#each result.cars as car}<td>
                      {money(car.difference_from_first)} ({percent(
                        car.difference_percentage_from_first,
                      )})
                    </td>{/each}
                </tr>{#each appState.metadata.features as f}<tr>
                    <td>{labels[f.name] ?? f.label}</td>{#each result.cars as car}<td
                        class:different={new Set(result.cars.map((c) => c.input[f.name])).size > 1}
                      >
                        {f.data_type === 'string'
                          ? car.input[f.name]
                          : f.options.length
                            ? car.input[f.name] === 1
                              ? 'Ada'
                              : 'Tidak ada'
                            : `${number(Number(car.input[f.name]))}${f.unit === 'km' ? ' km' : ''}`}
                      </td>{/each}
                  </tr>{/each}
              </tbody>
            </table>
          </div>
          <div class="panel-padding">
            {#each result.cars as car, i}{#each car.result.warnings as warning}<p
                  class="notice"
                  style="margin-bottom:8px"
                >
                  {names[i]}: {warning}
                </p>{/each}{/each}
          </div>
        </section>{/if}
    </Tabs>{/if}
</Feedback>
