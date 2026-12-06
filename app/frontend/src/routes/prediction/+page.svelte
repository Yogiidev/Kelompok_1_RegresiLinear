<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import { goto } from '$app/navigation';
  import { Calculator, RotateCcw, Check, Columns3, SlidersHorizontal } from '@lucide/svelte';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Tabs from '#lib/components/shared/Tabs.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import VehicleForm from '#lib/components/vehicle/VehicleForm.svelte';
  import VehicleQueue from '#lib/components/vehicle/VehicleQueue.svelte';
  import VehicleSummary from '#lib/components/vehicle/VehicleSummary.svelte';
  import HistoricalBenchmark from '#lib/components/prediction/HistoricalBenchmark.svelte';
  import CountUp from '#lib/components/shared/CountUp.svelte';
  import { appState, loadMetadata } from '#lib/state/app.svelte.js';
  import { api, ApiError, errorText } from '#lib/api/client.js';
  import { validateVehicle } from '#lib/utils/vehicle.js';
  import { money, position, percent } from '#lib/utils/format.js';
  import type { Draft, Vehicle, Prediction, Benchmark } from '#lib/types.js';
  let tab = $state('single');
  let draft = $state<Draft>({});
  let errors = $state<Record<string, string>>({});
  let busy = $state(false);
  let error = $state('');
  let result = $state<Prediction | null>(null);
  let submitted = $state<Vehicle | null>(null);
  let benchmark = $state<Benchmark | null>(null);
  let benchmarkLoading = $state(false);
  let benchmarkError = $state('');
  let controller: AbortController | undefined;
  let cars = $state<{ name: string; vehicle: Draft }[]>([{ name: 'Kendaraan 1', vehicle: {} }]);
  let active = $state(0);
  let batchErrors = $state<Record<number, Record<string, string>>>({});
  let batchResult = $state<Prediction[]>([]);
  let batchNames = $state<string[]>([]);
  let batchBusy = $state(false);
  let batchError = $state('');
  onMount(() => {
    if (appState.draft) {
      draft = { ...appState.draft };
      appState.draft = null;
    }
  });
  onDestroy(() => controller?.abort());
  function example() {
    if (appState.metadata) {
      draft = { ...appState.metadata.examples.request };
      errors = {};
    }
  }
  function reset() {
    controller?.abort();
    draft = {};
    errors = {};
    result = null;
    submitted = null;
    benchmark = null;
    benchmarkError = '';
    error = '';
  }
  async function loadBenchmark() {
    if (!submitted) return;
    controller?.abort();
    controller = new AbortController();
    const own = controller;
    benchmarkLoading = true;
    benchmarkError = '';
    try {
      const r = await api.benchmark.run(submitted, own.signal);
      if (!own.signal.aborted) benchmark = r.data;
    } catch (e) {
      if (!own.signal.aborted) benchmarkError = errorText(e);
    } finally {
      if (!own.signal.aborted) benchmarkLoading = false;
    }
  }
  async function predict() {
    if (!appState.metadata || busy) return;
    const checked = validateVehicle(draft, appState.metadata);
    errors = checked.errors;
    if (!checked.value) {
      error = 'Lengkapi spesifikasi kendaraan yang ditandai.';
      return;
    }
    busy = true;
    error = '';
    controller?.abort();
    benchmark = null;
    benchmarkError = '';
    try {
      const r = await api.prediction.single(checked.value);
      result = r.data;
      submitted = { ...checked.value };
      loadBenchmark();
    } catch (e) {
      error = errorText(e);
      if (e instanceof ApiError) errors = e.fields();
    } finally {
      busy = false;
    }
  }
  async function batch() {
    if (!appState.metadata || batchBusy) return;
    batchError = '';
    batchErrors = {};
    const inputs: Vehicle[] = [];
    cars.forEach((c, i) => {
      const checked = validateVehicle(c.vehicle, appState.metadata!);
      if (checked.value) inputs.push(checked.value);
      else batchErrors[i] = checked.errors;
    });
    const invalid = Object.keys(batchErrors);
    if (invalid.length) {
      active = Number(invalid[0]);
      batchError = 'Periksa input kendaraan yang ditandai.';
      return;
    }
    batchBusy = true;
    try {
      const r = await api.prediction.batch(inputs);
      batchResult = r.data;
      batchNames = cars.map((c) => c.name);
    } catch (e) {
      batchError = errorText(e);
      if (e instanceof ApiError) {
        cars.forEach((_, i) => (batchErrors[i] = e.fields(i)));
        const first = Object.keys(batchErrors).find(
          (i) => Object.keys(batchErrors[Number(i)]).length,
        );
        if (first) active = Number(first);
      }
    } finally {
      batchBusy = false;
    }
  }
  function carry(path: string) {
    if (submitted) {
      appState.draft = { ...submitted };
      goto(path);
    }
  }
</script>

<PageHeader
  title="Prediksi Harga"
  description="Temukan estimasi dan posisi harga kendaraan terhadap listing historis sejenis."
/>
<Feedback
  loading={appState.metadataLoading && !appState.metadata}
  error={appState.metadataError}
  retry={loadMetadata}
>
  {#if appState.metadata}<Tabs
      bind:value={tab}
      items={[
        { value: 'single', label: 'Prediksi Tunggal' },
        { value: 'batch', label: 'Prediksi Batch' },
      ]}
    >
      {#if tab === 'single'}<div class="prediction-grid">
          <section class="panel panel-padding">
            <div class="section-head">
              <div>
                <h2>Spesifikasi kendaraan</h2>
                <p class="small muted">
                  {appState.metadata.features.length} fitur wajib sesuai model training
                </p>
              </div>
              <Button class="av-btn" variant="outline" onclick={example} disabled={busy}>
                Gunakan Contoh
              </Button>
            </div>
            <form
              novalidate
              onsubmit={(e) => {
                e.preventDefault();
                predict();
              }}
            >
              <VehicleForm bind:value={draft} {errors} disabled={busy} />{#if error}<div class="mb-4">
                  <Feedback {error} />
                </div>{/if}
              <div class="form-actions">
                <Button class="av-btn" type="submit" disabled={busy}>
                  <Calculator size={16} />{busy ? 'Menghitung estimasi…' : 'Prediksi Harga'}
                </Button><Button class="av-btn" variant="ghost" onclick={reset} disabled={busy}>
                  <RotateCcw size={14} />Reset
                </Button>
              </div>
            </form>
          </section>
          <div class="stack result-sticky">
            <div class="price-result" aria-live="polite">
              <VehicleSummary vehicle={submitted ?? draft} />
              <div class="divider"></div>
              {#if result && submitted}<span class="result-label">Estimasi harga</span>
                <div class="price"><CountUp value={money(result.predicted_price)} /></div>
                <p class="small muted">
                  Estimasi dihasilkan oleh model Regresi Linear berdasarkan karakteristik kendaraan
                  yang dimasukkan.
                </p>
                <p class="success-line">
                  {#if result.history_saved}<Check size={14} aria-hidden="true" />Tersimpan pada riwayat{:else}Riwayat
                    belum tersimpan{/if}
                </p>
                {#if result.market_comparison}<div class="queue-summary">
                    <strong>{position(result.market_comparison.status)}</strong>
                    <div class="small muted">
                      Penawaran {money(result.market_comparison.offered_price)}, selisih {money(
                        result.market_comparison.difference,
                      )} ({percent(result.market_comparison.difference_percentage)})
                    </div>
                  </div>{/if}{#each result.warnings as warning}<p
                    class="notice section-space"
                  >
                    {warning}
                  </p>{/each}
                <p class="small muted num section-space">
                  {result.model.algorithm} ({result.model.version})
                </p>
                <div class="inline-actions section-space">
                  <Button class="av-btn" variant="outline" onclick={() => carry('/comparison')}>
                    <Columns3 />Bandingkan Mobil
                  </Button><Button
                    class="av-btn"
                    variant="outline"
                    onclick={() => carry('/simulation')}
                  >
                    <SlidersHorizontal />Simulasikan Harga
                  </Button>{#if result.prediction_id}<a
                      class="text-link small"
                      href={`/history/${result.prediction_id}`}
                    >
                      Lihat Riwayat
                    </a>{/if}<Button
                    class="av-btn"
                    variant="ghost"
                    onclick={() => document.getElementById('vehicle-brand')?.focus()}
                  >
                    Prediksi Ulang
                  </Button>
                </div>{:else}<Feedback
                  empty
                  title="Estimasi dimulai dari spesifikasi."
                  description="Isi data kendaraan atau gunakan contoh dari backend. Hasil dan pembanding historis akan ditampilkan di sini."
                />{/if}
            </div>
            {#if result}<HistoricalBenchmark
                data={benchmark}
                loading={benchmarkLoading}
                error={benchmarkError}
                retry={loadBenchmark}
              />{:else}<div class="notice">
                Hasil merupakan estimasi harga penawaran historis. Kondisi fisik, servis, dan harga
                transaksi tidak tersedia dalam dataset.
              </div>{/if}
          </div>
        </div>{:else}<div class="prediction-grid">
          <section class="panel panel-padding">
            <h2 class="mb-4">Antrean kendaraan</h2>
            <form
              novalidate
              onsubmit={(e) => {
                e.preventDefault();
                batch();
              }}
            >
              <VehicleQueue
                bind:cars
                bind:active
                errors={batchErrors}
                limit={appState.metadata.limits.batch}
                disabled={batchBusy}
              />{#if batchError}<div class="section-space">
                  <Feedback error={batchError} />
                </div>{/if}
              <div class="form-actions section-space">
                <Button class="av-btn" type="submit" disabled={batchBusy}>
                  {batchBusy ? 'Memproses batch…' : 'Prediksi Semua Kendaraan'}
                </Button>
              </div>
            </form>
          </section>
          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Hasil prediksi batch</h2>
                <p>Satu transaksi untuk seluruh kendaraan valid.</p>
              </div>
            </div>
            <Feedback
              empty={!batchResult.length}
              title="Belum ada hasil batch."
              description="Lengkapi kendaraan dalam antrean, lalu jalankan prediksi bersama."
            >
              {#if batchResult.length}<div class="panel-padding">
                  <div class="result-label">Rentang estimasi</div>
                  <h2 class="num section-space">
                    <CountUp
                      value={`${money(Math.min(...batchResult.map((r) => r.predicted_price)))} s.d. ${money(
                        Math.max(...batchResult.map((r) => r.predicted_price)),
                      )}`}
                    />
                  </h2>
                  <p class="small muted">{batchResult.length} kendaraan diproses</p>
                </div>
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Kendaraan</th><th class="numeric">Estimasi harga</th><th>Riwayat</th>
                      </tr>
                    </thead><tbody>
                      {#each batchResult as row, i}<tr>
                          <td>{batchNames[i]}</td><td class="numeric">
                            {money(row.predicted_price)}
                          </td><td>{row.history_saved ? 'Tersimpan' : 'Belum tersimpan'}</td>
                        </tr>{/each}
                    </tbody>
                  </table>
                </div>
                <div class="panel-padding">
                  {#each batchResult as row, i}{#each row.warnings as warning}<p
                        class="notice mb-2"
                      >
                        {batchNames[i]}: {warning}
                      </p>{/each}{/each}
                </div>{/if}
            </Feedback>
          </section>
        </div>{/if}
    </Tabs>{/if}
</Feedback>
<p class="small muted section-space">
  Jika koneksi terputus saat menyimpan, periksa riwayat sebelum mengulangi prediksi agar tidak
  membuat duplikasi.
</p>
