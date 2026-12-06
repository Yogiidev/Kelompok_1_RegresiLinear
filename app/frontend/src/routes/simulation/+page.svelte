<script lang="ts">
  import { onMount } from 'svelte';
  import { Plus, Trash2 } from '@lucide/svelte';
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import VehicleForm from '#lib/components/vehicle/VehicleForm.svelte';
  import VehicleField from '#lib/components/vehicle/VehicleField.svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import { Input } from '#lib/components/ui/input/index.js';
  import BaseChart from '#lib/components/charts/BaseChart.svelte';
  import { grouped } from '#lib/components/charts/options.js';
  import { appState, loadMetadata } from '#lib/state/app.svelte.js';
  import { api, ApiError, errorText } from '#lib/api/client.js';
  import { validateVehicle } from '#lib/utils/vehicle.js';
  import { money, percent, labels } from '#lib/utils/format.js';
  import type { Draft, Scenario, Simulation } from '#lib/types.js';
  let baseline = $state<Draft>({});
  let errors = $state<Record<string, string>>({});
  let scenarios = $state<
    { name: string; fields: { key: string; value: string | number | null | undefined }[] }[]
  >([{ name: 'Skenario 1', fields: [{ key: 'mileage', value: undefined }] }]);
  let scenarioErrors = $state<Record<number, Record<string, string>>>({});
  let error = $state('');
  let busy = $state(false);
  let result = $state<Simulation | null>(null);
  onMount(() => {
    if (appState.draft) {
      baseline = { ...appState.draft };
      delete baseline.offered_price;
      appState.draft = null;
    }
  });
  async function simulate() {
    if (!appState.metadata || busy) return;
    error = '';
    const checked = validateVehicle(baseline, appState.metadata);
    errors = checked.errors;
    scenarioErrors = {};
    if (!checked.value) {
      error = 'Lengkapi spesifikasi awal kendaraan.';
      return;
    }
    const payload: Scenario[] = [];
    scenarios.forEach((row, i) => {
      const changes: Draft = {};
      for (const f of row.fields) {
        if (f.key in changes)
          scenarioErrors[i] = {
            ...scenarioErrors[i],
            [f.key]: 'Atribut dipilih lebih dari sekali.',
          };
        changes[f.key] = f.value;
        if (f.value === undefined || f.value === null || f.value === '')
          scenarioErrors[i] = { ...scenarioErrors[i], [f.key]: 'Isi nilai perubahan.' };
      }
      const next = validateVehicle({ ...checked.value, ...changes }, appState.metadata!);
      if (!next.value) scenarioErrors[i] = { ...scenarioErrors[i], ...next.errors };
      payload.push({ name: row.name, changes });
    });
    if (Object.values(scenarioErrors).some((e) => Object.keys(e).length)) {
      error = 'Periksa perubahan skenario dan kombinasi kendaraan.';
      return;
    }
    busy = true;
    try {
      result = (await api.simulation.run(checked.value, payload)).data;
    } catch (e) {
      error = errorText(e);
      if (e instanceof ApiError) errors = e.fields();
    } finally {
      busy = false;
    }
  }
  function add() {
    if (scenarios.length < (appState.metadata?.limits.scenarios ?? 0))
      scenarios = [
        ...scenarios,
        {
          name: `Skenario ${scenarios.length + 1}`,
          fields: [{ key: 'mileage', value: undefined }],
        },
      ];
  }
</script>

<PageHeader
  title="Simulasi Harga"
  description="Lihat perubahan estimasi saat spesifikasi kendaraan diubah melalui skenario."
/>
<Feedback
  loading={appState.metadataLoading && !appState.metadata}
  error={appState.metadataError}
  retry={loadMetadata}
>
  {#if appState.metadata}<form
      novalidate
      onsubmit={(e) => {
        e.preventDefault();
        simulate();
      }}
    >
      <div class="grid-2">
        <section class="panel panel-padding">
          <div class="section-head">
            <h2>Spesifikasi awal</h2>
            <Button
              class="av-btn"
              variant="outline"
              disabled={busy}
              onclick={() => {
                if (appState.metadata) baseline = { ...appState.metadata.examples.request };
              }}
            >
              Gunakan Contoh
            </Button>
          </div>
          <VehicleForm bind:value={baseline} {errors} offer={false} disabled={busy} />
        </section>
        <section class="panel panel-padding">
          <div class="section-head">
            <div>
              <h2>Skenario perubahan</h2>
              <p class="small muted">
                Maksimum {appState.metadata.limits.scenarios} skenario · Tanpa mengubah target harga
              </p>
            </div>
          </div>
          {#each scenarios as row, i}<div class="scenario-row">
              <div class="scenario-head">
                <label class="sr-only" for={`scenario-name-${i}`}>
                  Nama skenario {i + 1}
                </label><Input
                  id={`scenario-name-${i}`}
                  bind:value={row.name}
                  required
                  maxlength={100}
                  disabled={busy}
                /><button
                  type="button"
                  class="icon-button"
                  disabled={busy || scenarios.length === 1}
                  aria-label={`Hapus ${row.name}`}
                  onclick={() => (scenarios = scenarios.filter((_, j) => j !== i))}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {#each row.fields as field, j}{@const feature = appState.metadata.features.find(
                  (f) => f.name === field.key,
                )}
                <div class="fields" style="margin-bottom:16px">
                  <div class="field">
                    <label for={`scenario-field-${i}-${j}`}>Atribut yang diubah</label><select
                      id={`scenario-field-${i}-${j}`}
                      value={field.key}
                      disabled={busy}
                      onchange={(e) => {
                        field.key = e.currentTarget.value;
                        field.value = undefined;
                      }}
                    >
                      {#each appState.metadata.features as f}<option value={f.name}>
                          {labels[f.name] ?? f.label}
                        </option>{/each}
                    </select>
                  </div>
                  {#if feature}<VehicleField
                      {feature}
                      bind:value={field.value}
                      id={`scenario-value-${i}-${j}`}
                      disabled={busy}
                      error={scenarioErrors[i]?.[field.key]}
                      options={field.key === 'model'
                        ? (appState.metadata.brand_models[
                            String(
                              row.fields.find((f) => f.key === 'brand')?.value ?? baseline.brand,
                            )
                          ] ?? [])
                        : undefined}
                    />{/if}
                </div>
                {#if row.fields.length > 1}<Button
                    class="av-btn"
                    variant="ghost"
                    disabled={busy}
                    onclick={() => (row.fields = row.fields.filter((_, k) => k !== j))}
                  >
                    Hapus perubahan
                  </Button>{/if}{/each}<Button
                class="av-btn"
                variant="outline"
                disabled={busy || row.fields.length >= appState.metadata.features.length}
                onclick={() => {
                  const f = appState.metadata?.features.find(
                    (f) => !row.fields.some((v) => v.key === f.name),
                  );
                  if (f) row.fields = [...row.fields, { key: f.name, value: undefined }];
                }}
              >
                Tambah perubahan
              </Button>{#each Object.entries(scenarioErrors[i] ?? {}).filter(([key]) => !row.fields.some((f) => f.key === key)) as [key, message]}<p
                  class="field-error"
                >
                  {labels[key] ?? key}: {message}
                </p>{/each}
            </div>{/each}
          <div class="inline-actions section-space">
            <Button
              class="av-btn"
              variant="outline"
              onclick={add}
              disabled={busy || scenarios.length >= appState.metadata.limits.scenarios}
            >
              <Plus />Tambah skenario
            </Button>
          </div>
          <p class="notice section-space">
            Perubahan estimasi merupakan hasil perhitungan model berdasarkan skenario yang
            diberikan. Hubungan sebab-akibat belum dibuktikan.
          </p>
          {#if error}<div class="section-space"><Feedback {error} /></div>{/if}
          <div class="form-actions section-space">
            <Button type="submit" class="av-btn" disabled={busy}>
              {busy ? 'Menjalankan simulasi…' : 'Jalankan Simulasi'}
            </Button>
          </div>
        </section>
      </div>
    </form>
    {#if result}<section class="panel section-space">
        <div class="panel-head">
          <div>
            <h2>Hasil simulasi</h2>
            <p>
              Baseline {money(result.baseline.predicted_price)} · Perubahan dibandingkan dengan spesifikasi
              awal
            </p>
          </div>
        </div>
        <div class="chart-wrap">
          <BaseChart
            options={grouped(result.visualization.labels, [
              { name: 'Estimasi harga', values: result.visualization.prices },
            ])}
            label="Perbandingan baseline dan hasil skenario harga"
            height={Math.max(280, result.scenarios.length * 38 + 100)}
          />
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Skenario</th><th>Perubahan</th><th class="numeric">Estimasi</th><th
                  class="numeric"
                >
                  Selisih
                </th><th class="numeric">Perubahan (%)</th>
              </tr>
            </thead><tbody>
              {#each result.scenarios as scenario}<tr>
                  <td>{scenario.name}</td><td class="wrap-cell">
                    {Object.entries(scenario.changes)
                      .map(([key, value]) => `${labels[key] ?? key}: ${value}`)
                      .join(' · ')}
                  </td><td class="numeric">{money(scenario.result.predicted_price)}</td><td
                    class="numeric"
                  >
                    {money(scenario.difference)}
                  </td><td class="numeric">{percent(scenario.difference_percentage)}</td>
                </tr>{/each}
            </tbody>
          </table>
        </div>
        <div class="panel-padding">
          {#each result.baseline.warnings as warning}<p class="notice" style="margin-bottom:8px">
              Baseline: {warning}
            </p>{/each}{#each result.scenarios as scenario}{#each scenario.result.warnings as warning}<p
                class="notice"
                style="margin-bottom:8px"
              >
                {scenario.name}: {warning}
              </p>{/each}{/each}
        </div>
      </section>{/if}{/if}
</Feedback>
