<script lang="ts">
  import PageHeader from '#lib/components/shared/PageHeader.svelte';
  import Feedback from '#lib/components/shared/Feedback.svelte';
  import Tabs from '#lib/components/shared/Tabs.svelte';
  import Metrics from '#lib/components/shared/Metrics.svelte';
  import Pagination from '#lib/components/shared/Pagination.svelte';
  import BaseChart from '#lib/components/charts/BaseChart.svelte';
  import {
    evaluationScatter,
    histogram,
    grouped,
    coefficients,
  } from '#lib/components/charts/options.js';
  import { api } from '#lib/api/client.js';
  import { resource } from '#lib/state/resource.svelte.js';
  import { money, number, percent, date, labels } from '#lib/utils/format.js';
  const data = resource<Awaited<ReturnType<typeof load>>>();
  const dictionary = resource<Awaited<ReturnType<typeof api.dataset.dictionary>>>();
  const coef = resource<Awaited<ReturnType<typeof api.model.coefficients>>>();
  let tab = $state('summary');
  let dictionaryQuery = $state('');
  let coefficientQuery = $state('');
  let coefficientPage = $state(1);
  async function load(signal: AbortSignal) {
    const [dataset, model, evaluation] = await Promise.all([
      api.dataset.info(signal),
      api.model.info(false, signal),
      api.model.evaluation(signal),
    ]);
    return { dataset: dataset.data, model: model.data, evaluation: evaluation.data };
  }
  const crisp = [
    {
      title: 'Business Understanding',
      purpose: 'Memahami kebutuhan estimasi harga kendaraan.',
      process:
        'Menentukan pengguna, tujuan bisnis dan Data Science, input spesifikasi, output harga serta benchmark historis. Estimasi mendukung keputusan tanpa menentukan harga transaksi secara pasti.',
      artifact: 'Tujuan proyek, sepuluh fitur, dan batasan studi kasus.',
    },
    {
      title: 'Data Understanding',
      purpose: 'Memahami sumber dan karakteristik listing.',
      process:
        'Meninjau sampel, dictionary, tipe dan satuan, statistik, missing values, duplikasi, distribusi serta hubungan antaratribut melalui EDA.',
      artifact: 'Tabel kualitas, histogram, boxplot, scatter, dan heatmap notebook.',
    },
    {
      title: 'Data Preparation',
      purpose: 'Menyiapkan data tanpa membocorkan informasi testing.',
      process:
        'Melakukan cleaning dan validasi logis. Outlier valid dipertahankan. GroupShuffleSplit memisahkan kelompok kendaraan. Imputer, StandardScaler dan OneHotEncoder di-fit hanya pada training.',
      artifact: 'CSV bersih, partisi training/testing, serta pipeline preprocessing.',
    },
    {
      title: 'Modeling',
      purpose: 'Mempelajari hubungan spesifikasi dengan harga.',
      process:
        'LinearRegression menjadi estimator utama. Konfigurasi basic dan extended dibandingkan melalui GroupKFold pada training; konfigurasi dipilih berdasarkan RMSE validasi.',
      artifact: 'Pipeline terlatih, konfigurasi final, intercept, serta koefisien.',
    },
    {
      title: 'Evaluation',
      purpose: 'Mengukur generalisasi dan batas model.',
      process:
        'Menghitung R², MAE dan RMSE, membandingkan training/testing serta baseline, memeriksa residual, contoh error, multikolinearitas dan cakupan kategori API.',
      artifact: 'Metrik, pasangan aktual-prediksi, residual, dan diagnostik evaluasi.',
    },
    {
      title: 'Deployment',
      purpose: 'Menyediakan estimasi interaktif dan konteks historis.',
      process:
        'Joblib menyimpan pipeline yang telah dievaluasi. FastAPI memuat PKL, memvalidasi input, lalu menjalankan inferensi. MySQL menyimpan listing, versi dan riwayat. Frontend Svelte mengonsumsi REST API Jalur B.',
      artifact: 'PKL, dua JSON model, 19 endpoint, dan antarmuka AutoValue.',
    },
  ];
  let dictionaryRows = $derived(
    (dictionary.data?.data ?? []).filter((row) =>
      `${row.name} ${row.description} ${row.original}`
        .toLowerCase()
        .includes(dictionaryQuery.toLowerCase()),
    ),
  );
  let coefficientRows = $derived(
    (coef.data?.data.coefficients ?? []).filter((row) =>
      row.feature.toLowerCase().includes(coefficientQuery.toLowerCase()),
    ),
  );
  $effect(() => {
    data.load(load);
    return () => data.abort();
  });
  $effect(() => {
    if (tab === 'dataset' && !dictionary.data)
      dictionary.load((signal) => api.dataset.dictionary(signal));
    if (tab === 'coefficients' && !coef.data) coef.load((signal) => api.model.coefficients(signal));
  });
</script>

<PageHeader
  title="Dataset & Model"
  description="Sumber data, proses CRISP-DM, dan bukti evaluasi di balik setiap estimasi."
/>
<Feedback loading={data.loading} error={data.error} retry={() => data.load(load)}>
  {#if data.data}{@const d = data.data.dataset}{@const m = data.data.model}{@const e =
      data.data.evaluation}<Tabs
      bind:value={tab}
      items={[
        { value: 'summary', label: 'Ringkasan' },
        { value: 'dataset', label: 'Dataset' },
        { value: 'crisp', label: 'CRISP-DM' },
        { value: 'evaluation', label: 'Evaluasi Model' },
        { value: 'coefficients', label: 'Koefisien' },
      ]}
    >
      {#if tab === 'summary'}<Metrics
          items={[
            {
              label: 'Dataset mentah',
              value: number(d.raw_rows),
              hint: `${d.raw_columns} atribut sumber`,
            },
            {
              label: 'Fitur prediktor',
              value: number(m.feature_count),
              hint: `${m.encoded_feature_count} kolom setelah encoding`,
            },
            {
              label: 'Data training',
              value: number(m.training_rows),
              hint: 'Untuk fitting dan pemilihan konfigurasi',
            },
            {
              label: 'Data testing',
              value: number(m.testing_rows),
              hint: 'Disisihkan dari pemilihan model',
            },
          ]}
        />
        <div class="grid-2">
          <section class="panel panel-padding">
            <div class="eyebrow">Model aktif</div>
            <h2 style="margin:10px 0 22px">{m.algorithm}</h2>
            <dl class="spec-list">
              <div>
                <dt>Versi model</dt>
                <dd>{m.version}</dd>
              </div>
              <div>
                <dt>Training terakhir</dt>
                <dd>{date(m.trained_at)}</dd>
              </div>
              <div>
                <dt>Target prediksi</dt>
                <dd>{m.target} · IDR</dd>
              </div>
              <div>
                <dt>Konfigurasi terpilih</dt>
                <dd>{e.selected_configuration}</dd>
              </div>
            </dl>
            <div class="divider"></div>
            <h3>Preprocessing</h3>
            <p class="prose" style="margin-top:8px">{m.preprocessing}</p>
            <p class="prose" style="margin-top:14px">{m.split}</p>
          </section>
          <section class="panel panel-padding">
            <h2>Performa pada data testing</h2>
            <dl class="bench-stats">
              <div>
                <dt>R² Score</dt>
                <dd>{number(e.test.r2, 4)}</dd>
              </div>
              <div>
                <dt>MAE</dt>
                <dd>{money(e.test.mae)}</dd>
              </div>
              <div>
                <dt>RMSE</dt>
                <dd>{money(e.test.rmse)}</dd>
              </div>
              <div>
                <dt>Cakupan input API</dt>
                <dd>{percent(e.deployment_support.supported_fraction * 100)}</dd>
              </div>
            </dl>
            <p class="notice">
              R² menjelaskan variasi target relatif terhadap rata-rata data evaluasi. Angka tersebut
              bukan persentase akurasi prediksi.
            </p>
          </section>
        </div>
        <section class="section-space">
          <h2>Keterbatasan model</h2>
          <div class="stack" style="gap:10px;margin-top:18px">
            {#each m.limitations as limitation}<p class="notice">{limitation}</p>{/each}
          </div>
        </section>
      {:else if tab === 'dataset'}<Metrics
          items={[
            { label: 'Data mentah', value: number(d.raw_rows), hint: `${d.raw_columns} kolom` },
            { label: 'Data bersih', value: number(d.clean_rows) },
            {
              label: 'Missing setelah cleaning',
              value: number(Object.values(d.missing_after).reduce((a, b) => a + b, 0)),
            },
            { label: 'Duplikasi setelah cleaning', value: number(d.duplicates_after) },
          ]}
        />
        <div class="grid-2">
          <section class="panel panel-padding">
            <h2>Identitas dataset</h2>
            <dl class="spec-list section-space">
              <div>
                <dt>Nama file</dt>
                <dd>{d.file}</dd>
              </div>
              <div>
                <dt>Target</dt>
                <dd>{d.target}</dd>
              </div>
              <div style="grid-column:1/-1">
                <dt>Sumber</dt>
                <dd>{d.source}</dd>
              </div>
              <div>
                <dt>URL sumber asli</dt>
                <dd>
                  {#if d.source_url}<a
                      href={d.source_url}
                      target="_blank"
                      rel="noreferrer"
                      class="text-link"
                    >
                      Lihat sumber
                    </a>{:else}Belum terverifikasi{/if}
                </dd>
              </div>
              <div>
                <dt>Lisensi</dt>
                <dd>{d.license ?? 'Belum terverifikasi'}</dd>
              </div>
              <div>
                <dt>Periode pengumpulan</dt>
                <dd>{d.collection_period ?? 'Belum terverifikasi'}</dd>
              </div>
            </dl>
          </section>
          <section class="panel panel-padding">
            <h2>Kualitas & cleaning</h2>
            <dl class="bench-stats">
              <div>
                <dt>Missing sebelum cleaning</dt>
                <dd>{number(Object.values(d.missing_before).reduce((a, b) => a + b, 0))}</dd>
              </div>
              <div>
                <dt>Duplikasi sebelum cleaning</dt>
                <dd>{number(d.duplicates_before)}</dd>
              </div>
              <div>
                <dt>Baris tidak valid dihapus</dt>
                <dd>{number(d.cleaning.invalid_rows_removed)}</dd>
              </div>
              <div>
                <dt>Duplikasi dihapus</dt>
                <dd>{number(d.cleaning.duplicates_removed)}</dd>
              </div>
            </dl>
            <p class="small muted">
              Di luar batas IQR: {Object.entries(d.outliers_iqr)
                .map(([k, v]) => `${labels[k] ?? k}: ${number(v)}`)
                .join(' · ')}. Observasi ekstrem yang valid dipertahankan.
            </p>
          </section>
        </div>
        <p class="notice section-space">{d.mileage_interpretation}</p>
        <section class="panel section-space">
          <div class="panel-head">
            <div>
              <h2>Data dictionary</h2>
              <p>Nama, tipe, satuan, dan peran seluruh atribut.</p>
            </div>
          </div>
          <div class="panel-padding">
            <input
              class="control"
              type="search"
              aria-label="Cari atribut dataset"
              placeholder="Cari atribut atau deskripsi…"
              bind:value={dictionaryQuery}
            />
          </div>
          <Feedback
            loading={dictionary.loading}
            error={dictionary.error}
            retry={() => dictionary.load((signal) => api.dataset.dictionary(signal))}
            empty={!!dictionary.data && !dictionaryRows.length}
            title="Atribut tidak ditemukan."
          >
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Atribut</th><th>Tipe</th><th>Deskripsi</th><th>Satuan</th><th>Peran</th>
                  </tr>
                </thead><tbody>
                  {#each dictionaryRows as row}<tr>
                      <td>
                        {row.name}
                        <div class="cell-sub">{row.original}</div>
                      </td><td>{row.data_type}</td><td class="wrap-cell">{row.description}</td><td>
                        {row.unit ?? '—'}
                      </td><td>
                        {(
                          {
                            feature: 'Prediktor',
                            target: 'Target',
                            historical_only: 'Historis',
                            excluded_target_leakage: 'Dikeluarkan: risiko leakage',
                          } as Record<string, string>
                        )[row.role] ?? row.role}
                      </td>
                    </tr>{/each}
                </tbody>
              </table>
            </div>
          </Feedback>
        </section>
        <section class="panel section-space">
          <div class="panel-head">
            <div>
              <h2>Seleksi fitur</h2>
              <p>Keputusan pemakaian atribut sebelum prediksi.</p>
            </div>
          </div>
          <div class="table-wrap section-space">
            <table>
              <thead><tr><th>Fitur</th><th>Digunakan</th><th>Alasan</th></tr></thead><tbody>
                {#each m.feature_selection as row}<tr>
                    <td>{labels[row.name] ?? row.name}</td><td>{row.used ? 'Ya' : 'Tidak'}</td><td
                      class="wrap-cell"
                    >
                      {row.reason}
                    </td>
                  </tr>{/each}
              </tbody>
            </table>
          </div>
        </section>
      {:else if tab === 'crisp'}<div class="timeline">
          {#each crisp as step}<article>
              <div class="eyebrow">{step.purpose}</div>
              <h2 style="margin-top:6px">{step.title}</h2>
              <p>{step.process}</p>
              <p><strong>Hasil:</strong> {step.artifact}</p>
            </article>{/each}
        </div>
        <p class="notice">
          {d.raw_rows} observasi sumber → {d.clean_rows} data bersih → {m.training_rows} training / {m.testing_rows}
          testing. Isi proses dirangkum dari notebook aktual; nilai numerik mengikuti backend.
        </p>
      {:else if tab === 'evaluation'}<Metrics
          items={[
            { label: 'R² testing', value: number(e.test.r2, 4), hint: 'Penjelasan variasi target' },
            { label: 'MAE testing', value: money(e.test.mae), hint: 'Rata-rata error absolut' },
            {
              label: 'RMSE testing',
              value: money(e.test.rmse),
              hint: 'Lebih peka terhadap error besar',
            },
            {
              label: 'Cakupan API',
              value: percent(e.deployment_support.supported_fraction * 100),
              hint: `${e.deployment_support.supported_test_rows}/${m.testing_rows} observasi testing`,
            },
          ]}
        />
        <section class="panel">
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Partisi</th><th class="numeric">R²</th><th class="numeric">MAE (Rp)</th><th
                    class="numeric"
                  >
                    RMSE (Rp)
                  </th>
                </tr>
              </thead><tbody>
                {#each [['Training', e.train], ['Testing', e.test], ['Baseline mean', e.baseline]] as [name, metric]}<tr>
                    <td>{name as string}</td><td class="numeric">
                      {number((metric as typeof e.test).r2, 6)}
                    </td><td class="numeric">{money((metric as typeof e.test).mae)}</td><td
                      class="numeric"
                    >
                      {money((metric as typeof e.test).rmse)}
                    </td>
                  </tr>{/each}
              </tbody>
            </table>
          </div>
        </section>
        <div class="grid-2 section-space">
          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Aktual vs prediksi</h2>
                <p>Data testing · Garis referensi ideal</p>
              </div>
            </div>
            <div class="chart-wrap">
              <BaseChart
                options={evaluationScatter(e.visualization.actual_vs_predicted)}
                label="Scatter harga aktual dan prediksi pada data testing dengan garis ideal"
              />
            </div>
          </section>
          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Residual vs estimasi</h2>
                <p>Residual = harga aktual − estimasi</p>
              </div>
            </div>
            <div class="chart-wrap">
              <BaseChart
                options={evaluationScatter(e.visualization.actual_vs_predicted, true)}
                label="Residual testing terhadap estimasi harga"
              />
            </div>
          </section>
          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Distribusi residual</h2>
                <p>Kesalahan estimasi dalam Rupiah</p>
              </div>
            </div>
            <div class="chart-wrap">
              <BaseChart
                options={histogram(
                  { bins: e.visualization.residual_histogram, currency: 'IDR' },
                  [],
                  'Residual (Rp)',
                  false,
                )}
                label="Histogram residual model pada data testing"
              />
            </div>
          </section>
          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>Training, testing & baseline</h2>
                <p>MAE dan RMSE pada skala yang sama</p>
              </div>
            </div>
            <div class="chart-wrap">
              <BaseChart
                options={grouped(
                  ['Training', 'Testing', 'Baseline'],
                  [
                    { name: 'MAE', values: [e.train.mae, e.test.mae, e.baseline.mae] },
                    { name: 'RMSE', values: [e.train.rmse, e.test.rmse, e.baseline.rmse] },
                  ],
                  'Error (Rp)',
                )}
                label="Perbandingan error training testing dan baseline"
              />
            </div>
          </section>
        </div>
        <section class="panel section-space">
          <div class="panel-head">
            <div>
              <h2>Pemilihan konfigurasi</h2>
              <p>Cross-validation hanya pada training</p>
            </div>
          </div>
          <div class="table-wrap section-space">
            <table>
              <thead>
                <tr>
                  <th>Konfigurasi</th><th class="numeric">R² validasi</th><th class="numeric">
                    MAE validasi
                  </th><th class="numeric">RMSE validasi</th>
                </tr>
              </thead><tbody>
                {#each Object.entries(e.cross_validation) as [name, row]}<tr>
                    <td>
                      {name}{#if name === e.selected_configuration}
                        <span class="tag accent">Terpilih</span>{/if}
                    </td><td class="numeric">{number(row.mean_r2, 4)}</td><td class="numeric">
                      {money(row.mean_mae)}
                    </td><td class="numeric">{money(row.mean_rmse)}</td>
                  </tr>{/each}
              </tbody>
            </table>
          </div>
        </section>
        <section class="panel panel-padding section-space">
          <h2>Cakupan API & interpretasi</h2>
          <p class="prose" style="margin-top:14px">
            Metrik utama memakai seluruh {m.testing_rows} observasi testing. Sebanyak {e
              .deployment_support.supported_test_rows} didukung API dan {e.deployment_support
              .unsupported_test_rows} ditolak karena kategori/kombinasi di luar training.
          </p>
          <p class="small muted" style="margin-top:10px">
            Subset didukung: R² {number(e.deployment_support.supported_test_metrics.r2, 4)}, MAE {money(
              e.deployment_support.supported_test_metrics.mae,
            )}, RMSE {money(e.deployment_support.supported_test_metrics.rmse)}. Subset ini tidak
            menggantikan evaluasi keseluruhan.
          </p>
          <div class="divider"></div>
          {#each e.interpretation as text}<p class="prose" style="margin-bottom:12px">
              {text}
            </p>{/each}
          <p class="notice">
            Matriks training: rank {e.visualization.design_matrix.rank} dari {e.visualization
              .design_matrix.columns} kolom; condition number {e.visualization.design_matrix.condition_number.toExponential(
              2,
            )}. Multikolinearitas membatasi pembacaan koefisien individual.
          </p>
        </section>
      {:else if tab === 'coefficients'}<Feedback
          loading={coef.loading}
          error={coef.error}
          retry={() => coef.load((signal) => api.model.coefficients(signal))}
        >
          {#if coef.data}{@const c = coef.data.data}
            <section class="panel panel-padding">
              <div class="section-head">
                <div>
                  <h2>Koefisien regresi</h2>
                  <p class="small muted">
                    12 koefisien dengan besar absolut tertinggi · Skala transformasi
                  </p>
                </div>
                <div>
                  <div class="small muted">Intercept</div>
                  <strong class="num">{money(c.intercept)}</strong>
                </div>
              </div>
              <BaseChart
                options={coefficients(c)}
                label="Koefisien regresi positif dan negatif pada skala transformasi"
                height={420}
              />
              <p class="notice">{c.interpretation}</p>
              <p class="small muted section-space">
                Numerik: {c.feature_scales.numeric}. Kategori: {c.feature_scales.categorical}.
                Koefisien menunjukkan asosiasi, bukan sebab-akibat atau feature importance bawaan.
              </p>
            </section>
            <section class="panel section-space">
              <div class="panel-padding">
                <input
                  class="control"
                  type="search"
                  aria-label="Cari koefisien"
                  placeholder="Cari fitur hasil transformasi…"
                  value={coefficientQuery}
                  oninput={(e) => {
                    coefficientQuery = e.currentTarget.value;
                    coefficientPage = 1;
                  }}
                />
              </div>
              <Feedback empty={!coefficientRows.length} title="Koefisien tidak ditemukan.">
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Fitur hasil transformasi</th><th class="numeric">Koefisien</th><th>
                          Arah
                        </th>
                      </tr>
                    </thead><tbody>
                      {#each coefficientRows.slice((coefficientPage - 1) * 25, coefficientPage * 25) as row}<tr>
                          <td>{row.feature}</td><td class="numeric">
                            {number(row.coefficient, 2)}
                          </td><td>
                            {row.coefficient > 0
                              ? 'Positif'
                              : row.coefficient < 0
                                ? 'Negatif'
                                : 'Nol'}
                          </td>
                        </tr>{/each}
                    </tbody>
                  </table>
                </div>
              </Feedback><Pagination
                data={{
                  page: coefficientPage,
                  limit: 25,
                  total: coefficientRows.length,
                  total_pages: Math.ceil(coefficientRows.length / 25),
                }}
                onchange={(p) => (coefficientPage = p)}
              />
            </section>{/if}
        </Feedback>{/if}
    </Tabs>{/if}
</Feedback>
