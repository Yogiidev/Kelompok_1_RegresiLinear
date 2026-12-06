import { At as attr, a as derived, s as ensure_array_like, zt as escape_html } from "../../../chunks/server.js";
import { t as PageHeader } from "../../../chunks/PageHeader.js";
import { a as number, c as Feedback, i as money, n as date, o as percent, r as labels } from "../../../chunks/format.js";
import { t as Tabs_1 } from "../../../chunks/Tabs.js";
import { t as Metrics } from "../../../chunks/Metrics.js";
import { t as Pagination } from "../../../chunks/Pagination.js";
import { c as BaseChart, i as grouped, n as coefficients, o as histogram, r as evaluationScatter } from "../../../chunks/options.js";
import { a as api } from "../../../chunks/app.svelte.js";
import { t as resource } from "../../../chunks/resource.svelte.js";
// src/routes/model/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const data = resource();
		const dictionary = resource();
		const coef = resource();
		let tab = "summary";
		let dictionaryQuery = "";
		let coefficientQuery = "";
		let coefficientPage = 1;
		async function load(signal) {
			const [dataset, model, evaluation] = await Promise.all([
				api.dataset.info(signal),
				api.model.info(false, signal),
				api.model.evaluation(signal)
			]);
			return {
				dataset: dataset.data,
				model: model.data,
				evaluation: evaluation.data
			};
		}
		const crisp = [
			{
				title: "Business Understanding",
				purpose: "Memahami kebutuhan estimasi harga kendaraan.",
				process: "Menentukan pengguna, tujuan bisnis dan Data Science, input spesifikasi, output harga serta benchmark historis. Estimasi mendukung keputusan tanpa menentukan harga transaksi secara pasti.",
				artifact: "Tujuan proyek, sepuluh fitur, dan batasan studi kasus."
			},
			{
				title: "Data Understanding",
				purpose: "Memahami sumber dan karakteristik listing.",
				process: "Meninjau sampel, dictionary, tipe dan satuan, statistik, missing values, duplikasi, distribusi serta hubungan antaratribut melalui EDA.",
				artifact: "Tabel kualitas, histogram, boxplot, scatter, dan heatmap notebook."
			},
			{
				title: "Data Preparation",
				purpose: "Menyiapkan data tanpa membocorkan informasi testing.",
				process: "Melakukan cleaning dan validasi logis. Outlier valid dipertahankan. GroupShuffleSplit memisahkan kelompok kendaraan. Imputer, StandardScaler dan OneHotEncoder di-fit hanya pada training.",
				artifact: "CSV bersih, partisi training/testing, serta pipeline preprocessing."
			},
			{
				title: "Modeling",
				purpose: "Mempelajari hubungan spesifikasi dengan harga.",
				process: "LinearRegression menjadi estimator utama. Konfigurasi basic dan extended dibandingkan melalui GroupKFold pada training; konfigurasi dipilih berdasarkan RMSE validasi.",
				artifact: "Pipeline terlatih, konfigurasi final, intercept, serta koefisien."
			},
			{
				title: "Evaluation",
				purpose: "Mengukur generalisasi dan batas model.",
				process: "Menghitung R², MAE dan RMSE, membandingkan training/testing serta baseline, memeriksa residual, contoh error, multikolinearitas dan cakupan kategori API.",
				artifact: "Metrik, pasangan aktual-prediksi, residual, dan diagnostik evaluasi."
			},
			{
				title: "Deployment",
				purpose: "Menyediakan estimasi interaktif dan konteks historis.",
				process: "Joblib menyimpan pipeline yang telah dievaluasi. FastAPI memuat PKL, memvalidasi input, lalu menjalankan inferensi. MySQL menyimpan listing, versi dan riwayat. Frontend Svelte mengonsumsi REST API Jalur B.",
				artifact: "PKL, dua JSON model, 19 endpoint, dan antarmuka AutoValue."
			}
		];
		let dictionaryRows = derived(() => (dictionary.data?.data ?? []).filter((row) => `${row.name} ${row.description} ${row.original}`.toLowerCase().includes(dictionaryQuery.toLowerCase())));
		let coefficientRows = derived(() => (coef.data?.data.coefficients ?? []).filter((row) => row.feature.toLowerCase().includes(coefficientQuery.toLowerCase())));
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			PageHeader($$renderer, {
				title: "Dataset & Model",
				description: "Sumber data, proses CRISP-DM, dan bukti evaluasi di balik setiap estimasi."
			});
			$$renderer.push(`<!----> `);
			Feedback($$renderer, {
				loading: data.loading,
				error: data.error,
				retry: () => data.load(load),
				children: ($$renderer) => {
					if (data.data) {
						$$renderer.push("<!--[0-->");
						const d = data.data.dataset;
						const m = data.data.model;
						const e = data.data.evaluation;
						Tabs_1($$renderer, {
							items: [
								{
									value: "summary",
									label: "Ringkasan"
								},
								{
									value: "dataset",
									label: "Dataset"
								},
								{
									value: "crisp",
									label: "CRISP-DM"
								},
								{
									value: "evaluation",
									label: "Evaluasi Model"
								},
								{
									value: "coefficients",
									label: "Koefisien"
								}
							],
							get value() {
								return tab;
							},
							set value($$value) {
								tab = $$value;
								$$settled = false;
							},
							children: ($$renderer) => {
								if (tab === "summary") {
									$$renderer.push("<!--[0-->");
									Metrics($$renderer, { items: [
										{
											label: "Dataset mentah",
											value: number(d.raw_rows),
											hint: `${d.raw_columns} atribut sumber`
										},
										{
											label: "Fitur prediktor",
											value: number(m.feature_count),
											hint: `${m.encoded_feature_count} kolom setelah encoding`
										},
										{
											label: "Data training",
											value: number(m.training_rows),
											hint: "Untuk fitting dan pemilihan konfigurasi"
										},
										{
											label: "Data testing",
											value: number(m.testing_rows),
											hint: "Disisihkan dari pemilihan model"
										}
									] });
									$$renderer.push(`<!----> <div class="grid-2"><section class="panel panel-padding"><div class="eyebrow">Model aktif</div> <h2 style="margin:10px 0 22px">${escape_html(m.algorithm)}</h2> <dl class="spec-list"><div><dt>Versi model</dt> <dd>${escape_html(m.version)}</dd></div> <div><dt>Training terakhir</dt> <dd>${escape_html(date(m.trained_at))}</dd></div> <div><dt>Target prediksi</dt> <dd>${escape_html(m.target)} · IDR</dd></div> <div><dt>Konfigurasi terpilih</dt> <dd>${escape_html(e.selected_configuration)}</dd></div></dl> <div class="divider"></div> <h3>Preprocessing</h3> <p class="prose" style="margin-top:8px">${escape_html(m.preprocessing)}</p> <p class="prose" style="margin-top:14px">${escape_html(m.split)}</p></section> <section class="panel panel-padding"><h2>Performa pada data testing</h2> <dl class="bench-stats"><div><dt>R² Score</dt> <dd>${escape_html(number(e.test.r2, 4))}</dd></div> <div><dt>MAE</dt> <dd>${escape_html(money(e.test.mae))}</dd></div> <div><dt>RMSE</dt> <dd>${escape_html(money(e.test.rmse))}</dd></div> <div><dt>Cakupan input API</dt> <dd>${escape_html(percent(e.deployment_support.supported_fraction * 100))}</dd></div></dl> <p class="notice">R² menjelaskan variasi target relatif terhadap rata-rata data evaluasi. Angka tersebut
              bukan persentase akurasi prediksi.</p></section></div> <section class="section-space"><h2>Keterbatasan model</h2> <div class="stack" style="gap:10px;margin-top:18px"><!--[-->`);
									const each_array = ensure_array_like(m.limitations);
									for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
										let limitation = each_array[$$index];
										$$renderer.push(`<p class="notice">${escape_html(limitation)}</p>`);
									}
									$$renderer.push(`<!--]--></div></section>`);
								} else if (tab === "dataset") {
									$$renderer.push("<!--[1-->");
									Metrics($$renderer, { items: [
										{
											label: "Data mentah",
											value: number(d.raw_rows),
											hint: `${d.raw_columns} kolom`
										},
										{
											label: "Data bersih",
											value: number(d.clean_rows)
										},
										{
											label: "Missing setelah cleaning",
											value: number(Object.values(d.missing_after).reduce((a, b) => a + b, 0))
										},
										{
											label: "Duplikasi setelah cleaning",
											value: number(d.duplicates_after)
										}
									] });
									$$renderer.push(`<!----> <div class="grid-2"><section class="panel panel-padding"><h2>Identitas dataset</h2> <dl class="spec-list section-space"><div><dt>Nama file</dt> <dd>${escape_html(d.file)}</dd></div> <div><dt>Target</dt> <dd>${escape_html(d.target)}</dd></div> <div style="grid-column:1/-1"><dt>Sumber</dt> <dd>${escape_html(d.source)}</dd></div> <div><dt>URL sumber asli</dt> <dd>`);
									if (d.source_url) $$renderer.push(`<!--[0--><a${attr("href", d.source_url)} target="_blank" rel="noreferrer" class="text-link">Lihat sumber</a>`);
									else $$renderer.push(`<!--[-1-->Belum terverifikasi`);
									$$renderer.push(`<!--]--></dd></div> <div><dt>Lisensi</dt> <dd>${escape_html(d.license ?? "Belum terverifikasi")}</dd></div> <div><dt>Periode pengumpulan</dt> <dd>${escape_html(d.collection_period ?? "Belum terverifikasi")}</dd></div></dl></section> <section class="panel panel-padding"><h2>Kualitas &amp; cleaning</h2> <dl class="bench-stats"><div><dt>Missing sebelum cleaning</dt> <dd>${escape_html(number(Object.values(d.missing_before).reduce((a, b) => a + b, 0)))}</dd></div> <div><dt>Duplikasi sebelum cleaning</dt> <dd>${escape_html(number(d.duplicates_before))}</dd></div> <div><dt>Baris tidak valid dihapus</dt> <dd>${escape_html(number(d.cleaning.invalid_rows_removed))}</dd></div> <div><dt>Duplikasi dihapus</dt> <dd>${escape_html(number(d.cleaning.duplicates_removed))}</dd></div></dl> <p class="small muted">Di luar batas IQR: ${escape_html(Object.entries(d.outliers_iqr).map(([k, v]) => `${labels[k] ?? k}: ${number(v)}`).join(" · "))}. Observasi ekstrem yang valid dipertahankan.</p></section></div> <p class="notice section-space">${escape_html(d.mileage_interpretation)}</p> <section class="panel section-space"><div class="panel-head"><div><h2>Data dictionary</h2> <p>Nama, tipe, satuan, dan peran seluruh atribut.</p></div></div> <div class="panel-padding"><input class="control" type="search" aria-label="Cari atribut dataset" placeholder="Cari atribut atau deskripsi…"${attr("value", dictionaryQuery)}/></div> `);
									Feedback($$renderer, {
										loading: dictionary.loading,
										error: dictionary.error,
										retry: () => dictionary.load((signal) => api.dataset.dictionary(signal)),
										empty: !!dictionary.data && !dictionaryRows().length,
										title: "Atribut tidak ditemukan.",
										children: ($$renderer) => {
											$$renderer.push(`<div class="table-wrap"><table><thead><tr><th>Atribut</th><th>Tipe</th><th>Deskripsi</th><th>Satuan</th><th>Peran</th></tr></thead><tbody><!--[-->`);
											const each_array_1 = ensure_array_like(dictionaryRows());
											for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
												let row = each_array_1[$$index_1];
												$$renderer.push(`<tr><td>${escape_html(row.name)} <div class="cell-sub">${escape_html(row.original)}</div></td><td>${escape_html(row.data_type)}</td><td class="wrap-cell">${escape_html(row.description)}</td><td>${escape_html(row.unit ?? "—")}</td><td>${escape_html({
													feature: "Prediktor",
													target: "Target",
													historical_only: "Historis",
													excluded_target_leakage: "Dikeluarkan: risiko leakage"
												}[row.role] ?? row.role)}</td></tr>`);
											}
											$$renderer.push(`<!--]--></tbody></table></div>`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></section> <section class="panel section-space"><div class="panel-head"><div><h2>Seleksi fitur</h2> <p>Keputusan pemakaian atribut sebelum prediksi.</p></div></div> <div class="table-wrap section-space"><table><thead><tr><th>Fitur</th><th>Digunakan</th><th>Alasan</th></tr></thead><tbody><!--[-->`);
									const each_array_2 = ensure_array_like(m.feature_selection);
									for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
										let row = each_array_2[$$index_2];
										$$renderer.push(`<tr><td>${escape_html(labels[row.name] ?? row.name)}</td><td>${escape_html(row.used ? "Ya" : "Tidak")}</td><td class="wrap-cell">${escape_html(row.reason)}</td></tr>`);
									}
									$$renderer.push(`<!--]--></tbody></table></div></section>`);
								} else if (tab === "crisp") {
									$$renderer.push(`<!--[2--><div class="timeline"><!--[-->`);
									const each_array_3 = ensure_array_like(crisp);
									for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
										let step = each_array_3[$$index_3];
										$$renderer.push(`<article><div class="eyebrow">${escape_html(step.purpose)}</div> <h2 style="margin-top:6px">${escape_html(step.title)}</h2> <p>${escape_html(step.process)}</p> <p><strong>Hasil:</strong> ${escape_html(step.artifact)}</p></article>`);
									}
									$$renderer.push(`<!--]--></div> <p class="notice">${escape_html(d.raw_rows)} observasi sumber → ${escape_html(d.clean_rows)} data bersih → ${escape_html(m.training_rows)} training / ${escape_html(m.testing_rows)}
          testing. Isi proses dirangkum dari notebook aktual; nilai numerik mengikuti backend.</p>`);
								} else if (tab === "evaluation") {
									$$renderer.push("<!--[3-->");
									Metrics($$renderer, { items: [
										{
											label: "R² testing",
											value: number(e.test.r2, 4),
											hint: "Penjelasan variasi target"
										},
										{
											label: "MAE testing",
											value: money(e.test.mae),
											hint: "Rata-rata error absolut"
										},
										{
											label: "RMSE testing",
											value: money(e.test.rmse),
											hint: "Lebih peka terhadap error besar"
										},
										{
											label: "Cakupan API",
											value: percent(e.deployment_support.supported_fraction * 100),
											hint: `${e.deployment_support.supported_test_rows}/${m.testing_rows} observasi testing`
										}
									] });
									$$renderer.push(`<!----> <section class="panel"><div class="table-wrap"><table><thead><tr><th>Partisi</th><th class="numeric">R²</th><th class="numeric">MAE (Rp)</th><th class="numeric">RMSE (Rp)</th></tr></thead><tbody><!--[-->`);
									const each_array_4 = ensure_array_like([
										["Training", e.train],
										["Testing", e.test],
										["Baseline mean", e.baseline]
									]);
									for (let $$index_4 = 0, $$length = each_array_4.length; $$index_4 < $$length; $$index_4++) {
										let [name, metric] = each_array_4[$$index_4];
										$$renderer.push(`<tr><td>${escape_html(name)}</td><td class="numeric">${escape_html(number(metric.r2, 6))}</td><td class="numeric">${escape_html(money(metric.mae))}</td><td class="numeric">${escape_html(money(metric.rmse))}</td></tr>`);
									}
									$$renderer.push(`<!--]--></tbody></table></div></section> <div class="grid-2 section-space"><section class="panel"><div class="panel-head"><div><h2>Aktual vs prediksi</h2> <p>Data testing · Garis referensi ideal</p></div></div> <div class="chart-wrap">`);
									BaseChart($$renderer, {
										options: evaluationScatter(e.visualization.actual_vs_predicted),
										label: "Scatter harga aktual dan prediksi pada data testing dengan garis ideal"
									});
									$$renderer.push(`<!----></div></section> <section class="panel"><div class="panel-head"><div><h2>Residual vs estimasi</h2> <p>Residual = harga aktual − estimasi</p></div></div> <div class="chart-wrap">`);
									BaseChart($$renderer, {
										options: evaluationScatter(e.visualization.actual_vs_predicted, true),
										label: "Residual testing terhadap estimasi harga"
									});
									$$renderer.push(`<!----></div></section> <section class="panel"><div class="panel-head"><div><h2>Distribusi residual</h2> <p>Kesalahan estimasi dalam Rupiah</p></div></div> <div class="chart-wrap">`);
									BaseChart($$renderer, {
										options: histogram({
											bins: e.visualization.residual_histogram,
											currency: "IDR"
										}, [], "Residual (Rp)", false),
										label: "Histogram residual model pada data testing"
									});
									$$renderer.push(`<!----></div></section> <section class="panel"><div class="panel-head"><div><h2>Training, testing &amp; baseline</h2> <p>MAE dan RMSE pada skala yang sama</p></div></div> <div class="chart-wrap">`);
									BaseChart($$renderer, {
										options: grouped([
											"Training",
											"Testing",
											"Baseline"
										], [{
											name: "MAE",
											values: [
												e.train.mae,
												e.test.mae,
												e.baseline.mae
											]
										}, {
											name: "RMSE",
											values: [
												e.train.rmse,
												e.test.rmse,
												e.baseline.rmse
											]
										}], "Error (Rp)"),
										label: "Perbandingan error training testing dan baseline"
									});
									$$renderer.push(`<!----></div></section></div> <section class="panel section-space"><div class="panel-head"><div><h2>Pemilihan konfigurasi</h2> <p>Cross-validation hanya pada training</p></div></div> <div class="table-wrap section-space"><table><thead><tr><th>Konfigurasi</th><th class="numeric">R² validasi</th><th class="numeric">MAE validasi</th><th class="numeric">RMSE validasi</th></tr></thead><tbody><!--[-->`);
									const each_array_5 = ensure_array_like(Object.entries(e.cross_validation));
									for (let $$index_5 = 0, $$length = each_array_5.length; $$index_5 < $$length; $$index_5++) {
										let [name, row] = each_array_5[$$index_5];
										$$renderer.push(`<tr><td>${escape_html(name)}`);
										if (name === e.selected_configuration) $$renderer.push(`<!--[0--><span class="tag accent">Terpilih</span>`);
										else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--></td><td class="numeric">${escape_html(number(row.mean_r2, 4))}</td><td class="numeric">${escape_html(money(row.mean_mae))}</td><td class="numeric">${escape_html(money(row.mean_rmse))}</td></tr>`);
									}
									$$renderer.push(`<!--]--></tbody></table></div></section> <section class="panel panel-padding section-space"><h2>Cakupan API &amp; interpretasi</h2> <p class="prose" style="margin-top:14px">Metrik utama memakai seluruh ${escape_html(m.testing_rows)} observasi testing. Sebanyak ${escape_html(e.deployment_support.supported_test_rows)} didukung API dan ${escape_html(e.deployment_support.unsupported_test_rows)} ditolak karena kategori/kombinasi di luar training.</p> <p class="small muted" style="margin-top:10px">Subset didukung: R² ${escape_html(number(e.deployment_support.supported_test_metrics.r2, 4))}, MAE ${escape_html(money(e.deployment_support.supported_test_metrics.mae))}, RMSE ${escape_html(money(e.deployment_support.supported_test_metrics.rmse))}. Subset ini tidak
            menggantikan evaluasi keseluruhan.</p> <div class="divider"></div> <!--[-->`);
									const each_array_6 = ensure_array_like(e.interpretation);
									for (let $$index_6 = 0, $$length = each_array_6.length; $$index_6 < $$length; $$index_6++) {
										let text = each_array_6[$$index_6];
										$$renderer.push(`<p class="prose" style="margin-bottom:12px">${escape_html(text)}</p>`);
									}
									$$renderer.push(`<!--]--> <p class="notice">Matriks training: rank ${escape_html(e.visualization.design_matrix.rank)} dari ${escape_html(e.visualization.design_matrix.columns)} kolom; condition number ${escape_html(e.visualization.design_matrix.condition_number.toExponential(2))}. Multikolinearitas membatasi pembacaan koefisien individual.</p></section>`);
								} else if (tab === "coefficients") {
									$$renderer.push("<!--[4-->");
									Feedback($$renderer, {
										loading: coef.loading,
										error: coef.error,
										retry: () => coef.load((signal) => api.model.coefficients(signal)),
										children: ($$renderer) => {
											if (coef.data) {
												$$renderer.push("<!--[0-->");
												const c = coef.data.data;
												$$renderer.push(`<section class="panel panel-padding"><div class="section-head"><div><h2>Koefisien regresi</h2> <p class="small muted">12 koefisien dengan besar absolut tertinggi · Skala transformasi</p></div> <div><div class="small muted">Intercept</div> <strong class="num">${escape_html(money(c.intercept))}</strong></div></div> `);
												BaseChart($$renderer, {
													options: coefficients(c),
													label: "Koefisien regresi positif dan negatif pada skala transformasi",
													height: 420
												});
												$$renderer.push(`<!----> <p class="notice">${escape_html(c.interpretation)}</p> <p class="small muted section-space">Numerik: ${escape_html(c.feature_scales.numeric)}. Kategori: ${escape_html(c.feature_scales.categorical)}.
                Koefisien menunjukkan asosiasi, bukan sebab-akibat atau feature importance bawaan.</p></section> <section class="panel section-space"><div class="panel-padding"><input class="control" type="search" aria-label="Cari koefisien" placeholder="Cari fitur hasil transformasi…"${attr("value", coefficientQuery)}/></div> `);
												Feedback($$renderer, {
													empty: !coefficientRows().length,
													title: "Koefisien tidak ditemukan.",
													children: ($$renderer) => {
														$$renderer.push(`<div class="table-wrap"><table><thead><tr><th>Fitur hasil transformasi</th><th class="numeric">Koefisien</th><th>Arah</th></tr></thead><tbody><!--[-->`);
														const each_array_7 = ensure_array_like(coefficientRows().slice((coefficientPage - 1) * 25, coefficientPage * 25));
														for (let $$index_7 = 0, $$length = each_array_7.length; $$index_7 < $$length; $$index_7++) {
															let row = each_array_7[$$index_7];
															$$renderer.push(`<tr><td>${escape_html(row.feature)}</td><td class="numeric">${escape_html(number(row.coefficient, 2))}</td><td>${escape_html(row.coefficient > 0 ? "Positif" : row.coefficient < 0 ? "Negatif" : "Nol")}</td></tr>`);
														}
														$$renderer.push(`<!--]--></tbody></table></div>`);
													},
													$$slots: { default: true }
												});
												$$renderer.push(`<!---->`);
												Pagination($$renderer, {
													data: {
														page: coefficientPage,
														limit: 25,
														total: coefficientRows().length,
														total_pages: Math.ceil(coefficientRows().length / 25)
													},
													onchange: (p) => coefficientPage = p
												});
												$$renderer.push(`<!----></section>`);
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]-->`);
										},
										$$slots: { default: true }
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map