<script lang="ts">
  import * as Dialog from '#lib/components/ui/dialog/index.js';
  import { Button } from '#lib/components/ui/button/index.js';
  import { appState } from '#lib/state/app.svelte.js';
  import type { Query } from '#lib/types.js';
  let {
    open = $bindable(false),
    value,
    kind = 'cars',
    onapply,
  }: {
    open: boolean;
    value: Query;
    kind?: 'cars' | 'history';
    onapply: (query: Query) => void;
  } = $props();
  let draft = $state<Query>({});
  let validationError = $state('');
  $effect(() => {
    if (open) {
      draft = { ...value };
      validationError = '';
    }
  });
  const ranges = [
    ['production_year_min', 'Tahun minimum'],
    ['production_year_max', 'Tahun maksimum'],
    ['price_min', 'Harga minimum (Rp)'],
    ['price_max', 'Harga maksimum (Rp)'],
    ['mileage_min', 'Kilometer minimum'],
    ['mileage_max', 'Kilometer maksimum'],
  ];
  function categories(key: string) {
    return key === 'model' && draft.brand
      ? (appState.metadata?.brand_models[String(draft.brand)] ?? [])
      : (appState.metadata?.features.find((f) => f.name === key)?.options ?? []);
  }
  function localTime(v: unknown) {
    if (!v) return '';
    const d = new Date(String(v));
    return isNaN(d.valueOf())
      ? ''
      : new Date(d.valueOf() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
  function apply() {
    validationError = '';
    for (const prefix of ['production_year', 'price', 'mileage']) {
      const min = draft[prefix + '_min'];
      const max = draft[prefix + '_max'];
      if (
        min !== undefined &&
        min !== '' &&
        max !== undefined &&
        max !== '' &&
        Number(min) > Number(max)
      ) {
        validationError = 'Batas minimum tidak boleh melampaui maksimum.';
        return;
      }
    }
    if (
      draft.created_from &&
      draft.created_to &&
      new Date(String(draft.created_from)) > new Date(String(draft.created_to))
    ) {
      validationError = 'Waktu awal tidak boleh melewati waktu akhir.';
      return;
    }
    const cleared = Object.fromEntries(Object.keys(value).map((key) => [key, '']));
    open = false;
    onapply({ ...cleared, ...draft, page: 1 });
  }
</script>

<Dialog.Root bind:open>
  <Dialog.Content class="filter-dialog max-h-[90vh] overflow-y-auto sm:max-w-2xl">
    <Dialog.Header>
      <Dialog.Title>
        Filter {kind === 'history' ? 'riwayat prediksi' : 'kendaraan historis'}
      </Dialog.Title><Dialog.Description>
        Pilih atribut yang ingin dibatasi. Nilai minimum dan maksimum bersifat inklusif.
      </Dialog.Description>
    </Dialog.Header>
    <form
      onsubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      <div class="filter-grid">
        {#each kind === 'history' ? ['brand', 'model'] : ['brand', 'model', 'transmission', 'location'] as key}<div
            class="field"
          >
            <label for={`filter-${key}`}>
              {(
                {
                  brand: 'Merek',
                  model: 'Model & varian',
                  transmission: 'Transmisi',
                  location: 'Lokasi',
                } as Record<string, string>
              )[key]}
            </label><select
              id={`filter-${key}`}
              value={draft[key] ?? ''}
              onchange={(e) => {
                draft[key] = e.currentTarget.value;
                if (key === 'brand') draft.model = '';
              }}
            >
              <option value=""> Semua </option>{#each categories(key) as option}<option
                  value={option}
                >
                  {option}
                </option>{/each}
            </select>
          </div>{/each}{#each ranges.filter(([key]) => kind !== 'history' || key.startsWith('price')) as [key, label]}<div
            class="field"
          >
            <label for={`filter-${key}`}>{label}</label><input
              class="control"
              id={`filter-${key}`}
              type="number"
              min="0"
              value={draft[key] ?? ''}
              oninput={(e) => (draft[key] = e.currentTarget.value)}
            />
          </div>{/each}{#if kind === 'history'}<div class="field">
            <label for="filter-model_version">Versi model</label><input
              class="control"
              id="filter-model_version"
              value={draft.model_version ?? ''}
              oninput={(e) => (draft.model_version = e.currentTarget.value)}
              placeholder={appState.metadata?.model_version}
            />
          </div>
          {#each [['created_from', 'Dari waktu'], ['created_to', 'Sampai waktu']] as [key, label]}<div
              class="field"
            >
              <label for={`filter-${key}`}>{label}</label><input
                class="control"
                id={`filter-${key}`}
                type="datetime-local"
                value={localTime(draft[key])}
                onchange={(e) =>
                  (draft[key] = e.currentTarget.value
                    ? new Date(e.currentTarget.value).toISOString()
                    : '')}
              />
              <p class="field-hint">Mengikuti zona waktu perangkat.</p>
            </div>{/each}{/if}
      </div>
      {#if validationError}<p class="field-error section-space" role="alert">
          {validationError}
        </p>{/if}
      <div class="filter-actions">
        <Button class="av-btn" variant="outline" onclick={() => (draft = {})}>
          Kosongkan
        </Button><Button class="av-btn" type="submit">Terapkan filter</Button>
      </div>
    </form>
  </Dialog.Content>
</Dialog.Root>
