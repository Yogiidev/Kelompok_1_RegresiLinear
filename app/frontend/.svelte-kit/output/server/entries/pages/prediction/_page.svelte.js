import { At as attr, s as ensure_array_like, zt as escape_html } from "../../../chunks/server.js";
import { i as onDestroy, t as Button } from "../../../chunks/button.js";
import { n as goto } from "../../../chunks/navigation.js";
import { n as Calculator, t as Columns_3 } from "../../../chunks/columns-3.js";
import { t as Rotate_ccw } from "../../../chunks/rotate-ccw.js";
import { a as Check, t as VehicleForm } from "../../../chunks/VehicleForm.js";
import { t as Sliders_horizontal } from "../../../chunks/sliders-horizontal.js";
import { t as PageHeader } from "../../../chunks/PageHeader.js";
import { t as Tabs_1 } from "../../../chunks/Tabs.js";
import { a as number, c as Feedback, i as money, o as percent, s as position } from "../../../chunks/format.js";
import { t as VehicleQueue } from "../../../chunks/VehicleQueue.js";
import { c as BaseChart, o as histogram, s as scatter } from "../../../chunks/options.js";
import { t as CountUp } from "../../../chunks/CountUp.js";
import { a as api, o as errorText, r as loadMetadata, t as appState } from "../../../chunks/app.svelte.js";
// src/lib/components/vehicle/VehicleSummary.svelte
function VehicleSummary($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { vehicle } = $$props;
		$$renderer.push(`<div><div class="vehicle-line">${escape_html(vehicle.brand || "Kendaraan belum dipilih")} ${escape_html(vehicle.model || "")}</div> <div class="vehicle-facts">${escape_html([
			vehicle.production_year,
			vehicle.transmission,
			typeof vehicle.mileage === "number" ? `${number(vehicle.mileage)} km` : null,
			vehicle.location
		].filter(Boolean).join(", ") || "Lengkapi spesifikasi untuk memulai estimasi.")}</div></div>`);
	});
}
// src/lib/components/prediction/HistoricalBenchmark.svelte
function HistoricalBenchmark($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, loading, error, retry } = $$props;
		let view = "distribution";
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<section class="panel"><div class="panel-head"><div><h2>Posisi terhadap harga historis</h2> <p>Pembanding kendaraan dengan spesifikasi sejenis.</p></div> `);
			if (data) $$renderer.push(`<!--[0--><span class="tag">${escape_html(number(data.historical.count))} pembanding</span>`);
			else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> <div class="panel-padding">`);
			Feedback($$renderer, {
				loading,
				error,
				retry,
				children: ($$renderer) => {
					if (data) {
						$$renderer.push("<!--[0-->");
						if (data.historical.count) {
							$$renderer.push(`<!--[0--><p class="small muted">${escape_html(data.criteria.brand)}
            ${escape_html(data.criteria.model)} (toleransi tahun ±${escape_html(data.criteria.year_tolerance)})</p> <dl class="bench-stats"><!--[-->`);
							const each_array = ensure_array_like([
								["Minimum", data.historical.minimum_price],
								["Maksimum", data.historical.maximum_price],
								["Rata-rata", data.historical.average_price],
								["Median", data.historical.median_price]
							]);
							for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
								let [label, value] = each_array[$$index];
								$$renderer.push(`<div><dt>${escape_html(label)}</dt> <dd>${escape_html(money(value))}</dd></div>`);
							}
							$$renderer.push(`<!--]--></dl> `);
							if (data.relative_position) $$renderer.push(`<!--[0--><div class="notice"><strong>${escape_html(position(data.relative_position.status))}</strong><br/>Persentil empiris ${escape_html(percent(data.relative_position.percentile_rank))}, selisih terhadap median ${escape_html(money(data.relative_position.difference_from_median))} (${escape_html(percent(data.relative_position.difference_percentage_from_median))}). Persentil menunjukkan posisi dalam sampel, bukan confidence.</div>`);
							else $$renderer.push("<!--[-1-->");
							$$renderer.push(`<!--]--> <div class="section-space">`);
							Tabs_1($$renderer, {
								items: [{
									value: "distribution",
									label: "Distribusi harga"
								}, {
									value: "scatter",
									label: "Jarak tempuh & harga"
								}],
								get value() {
									return view;
								},
								set value($$value) {
									view = $$value;
									$$settled = false;
								},
								children: ($$renderer) => {
									if (view === "distribution") {
										$$renderer.push("<!--[0-->");
										BaseChart($$renderer, {
											options: histogram(data.visualization.price_distribution, data.visualization.markers),
											label: "Histogram harga historis dengan marker estimasi dan median"
										});
									} else {
										$$renderer.push("<!--[-1-->");
										BaseChart($$renderer, {
											options: scatter(data.visualization.scatter.points),
											label: "Scatter jarak tempuh dan harga kendaraan pembanding"
										});
									}
									$$renderer.push(`<!--]-->`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----></div> <p class="small muted">Garis estimasi menunjukkan posisi harga pengguna. Rentang historis bukan interval
            kepercayaan model.</p>`);
						} else {
							$$renderer.push("<!--[-1-->");
							Feedback($$renderer, {
								empty: true,
								title: "Belum ada kendaraan pembanding.",
								description: "Estimasi tetap tersedia. Dataset belum memiliki kendaraan yang memenuhi kriteria pencocokan."
							});
						}
						$$renderer.push(`<!--]--><!--[-->`);
						const each_array_1 = ensure_array_like(data.warnings);
						for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
							let warning = each_array_1[$$index_1];
							$$renderer.push(`<p class="notice section-space">${escape_html(warning)}</p>`);
						}
						$$renderer.push(`<!--]-->`);
						if (data.cars.length) {
							$$renderer.push(`<!--[0--><h3 class="section-space">Kendaraan sejenis</h3> <div class="table-wrap section-space"><table><thead><tr><th>Kendaraan</th><th class="numeric">Harga historis</th><th>Kedekatan</th></tr></thead><tbody><!--[-->`);
							const each_array_2 = ensure_array_like(data.cars);
							for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
								let car = each_array_2[$$index_2];
								$$renderer.push(`<tr><td><a class="text-link"${attr("href", `/cars/${car.id}`)}>${escape_html(car.brand)} ${escape_html(car.model)}</a> <div class="cell-sub">${escape_html(car.production_year)}, ${escape_html(number(car.mileage))} km</div></td><td class="numeric">${escape_html(money(car.price))}</td><td class="small muted">Selisih ${escape_html(car.similarity?.year_distance)} tahun<br/>${escape_html(number(car.similarity?.mileage_distance))} km</td></tr>`);
							}
							$$renderer.push(`<!--]--></tbody></table></div>`);
						} else $$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div></section>`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
	});
}
// src/routes/prediction/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let tab = "single";
		let draft = {};
		let errors = {};
		let busy = false;
		let error = "";
		let result = null;
		let submitted = null;
		let benchmark = null;
		let benchmarkLoading = false;
		let benchmarkError = "";
		let controller;
		let cars = [{
			name: "Kendaraan 1",
			vehicle: {}
		}];
		let active = 0;
		let batchErrors = {};
		let batchResult = [];
		let batchNames = [];
		let batchBusy = false;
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
			benchmarkError = "";
			error = "";
		}
		async function loadBenchmark() {
			if (!submitted) return;
			controller?.abort();
			controller = new AbortController();
			const own = controller;
			benchmarkLoading = true;
			benchmarkError = "";
			try {
				const r = await api.benchmark.run(submitted, own.signal);
				if (!own.signal.aborted) benchmark = r.data;
			} catch (e) {
				if (!own.signal.aborted) benchmarkError = errorText(e);
			} finally {
				if (!own.signal.aborted) benchmarkLoading = false;
			}
		}
		function carry(path) {
			if (submitted) {
				appState.draft = { ...submitted };
				goto(path);
			}
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			PageHeader($$renderer, {
				title: "Prediksi Harga",
				description: "Temukan estimasi dan posisi harga kendaraan terhadap listing historis sejenis."
			});
			$$renderer.push(`<!----> `);
			Feedback($$renderer, {
				loading: appState.metadataLoading && !appState.metadata,
				error: appState.metadataError,
				retry: loadMetadata,
				children: ($$renderer) => {
					if (appState.metadata) {
						$$renderer.push("<!--[0-->");
						Tabs_1($$renderer, {
							items: [{
								value: "single",
								label: "Prediksi Tunggal"
							}, {
								value: "batch",
								label: "Prediksi Batch"
							}],
							get value() {
								return tab;
							},
							set value($$value) {
								tab = $$value;
								$$settled = false;
							},
							children: ($$renderer) => {
								if (tab === "single") {
									$$renderer.push(`<!--[0--><div class="prediction-grid"><section class="panel panel-padding"><div class="section-head"><div><h2>Spesifikasi kendaraan</h2> <p class="small muted">${escape_html(appState.metadata.features.length)} fitur wajib sesuai model training</p></div> `);
									Button($$renderer, {
										class: "av-btn",
										variant: "outline",
										onclick: example,
										disabled: busy,
										children: ($$renderer) => {
											$$renderer.push(`<!---->Gunakan Contoh`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></div> <form novalidate="">`);
									VehicleForm($$renderer, {
										errors,
										disabled: busy,
										get value() {
											return draft;
										},
										set value($$value) {
											draft = $$value;
											$$settled = false;
										}
									});
									$$renderer.push(`<!---->`);
									if (error) {
										$$renderer.push(`<!--[0--><div class="mb-4">`);
										Feedback($$renderer, { error });
										$$renderer.push(`<!----></div>`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="form-actions">`);
									Button($$renderer, {
										class: "av-btn",
										type: "submit",
										disabled: busy,
										children: ($$renderer) => {
											Calculator($$renderer, { size: 16 });
											$$renderer.push(`<!---->${escape_html("Prediksi Harga")}`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!---->`);
									Button($$renderer, {
										class: "av-btn",
										variant: "ghost",
										onclick: reset,
										disabled: busy,
										children: ($$renderer) => {
											Rotate_ccw($$renderer, { size: 14 });
											$$renderer.push(`<!---->Reset`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></div></form></section> <div class="stack result-sticky"><div class="price-result" aria-live="polite">`);
									VehicleSummary($$renderer, { vehicle: submitted ?? draft });
									$$renderer.push(`<!----> <div class="divider"></div> `);
									if (result && submitted) {
										$$renderer.push(`<!--[0--><span class="result-label">Estimasi harga</span> <div class="price">`);
										CountUp($$renderer, { value: money(result.predicted_price) });
										$$renderer.push(`<!----></div> <p class="small muted">Estimasi dihasilkan oleh model Regresi Linear berdasarkan karakteristik kendaraan
                  yang dimasukkan.</p> <p class="success-line">`);
										if (result.history_saved) {
											$$renderer.push("<!--[0-->");
											Check($$renderer, {
												size: 14,
												"aria-hidden": "true"
											});
											$$renderer.push(`<!---->Tersimpan pada riwayat`);
										} else $$renderer.push(`<!--[-1-->Riwayat
                    belum tersimpan`);
										$$renderer.push(`<!--]--></p> `);
										if (result.market_comparison) $$renderer.push(`<!--[0--><div class="queue-summary"><strong>${escape_html(position(result.market_comparison.status))}</strong> <div class="small muted">Penawaran ${escape_html(money(result.market_comparison.offered_price))}, selisih ${escape_html(money(result.market_comparison.difference))} (${escape_html(percent(result.market_comparison.difference_percentage))})</div></div>`);
										else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]--><!--[-->`);
										const each_array = ensure_array_like(result.warnings);
										for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
											let warning = each_array[$$index];
											$$renderer.push(`<p class="notice section-space">${escape_html(warning)}</p>`);
										}
										$$renderer.push(`<!--]--> <p class="small muted num section-space">${escape_html(result.model.algorithm)} (${escape_html(result.model.version)})</p> <div class="inline-actions section-space">`);
										Button($$renderer, {
											class: "av-btn",
											variant: "outline",
											onclick: () => carry("/comparison"),
											children: ($$renderer) => {
												Columns_3($$renderer, {});
												$$renderer.push(`<!---->Bandingkan Mobil`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!---->`);
										Button($$renderer, {
											class: "av-btn",
											variant: "outline",
											onclick: () => carry("/simulation"),
											children: ($$renderer) => {
												Sliders_horizontal($$renderer, {});
												$$renderer.push(`<!---->Simulasikan Harga`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!---->`);
										if (result.prediction_id) $$renderer.push(`<!--[0--><a class="text-link small"${attr("href", `/history/${result.prediction_id}`)}>Lihat Riwayat</a>`);
										else $$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
										Button($$renderer, {
											class: "av-btn",
											variant: "ghost",
											onclick: () => document.getElementById("vehicle-brand")?.focus(),
											children: ($$renderer) => {
												$$renderer.push(`<!---->Prediksi Ulang`);
											},
											$$slots: { default: true }
										});
										$$renderer.push(`<!----></div>`);
									} else {
										$$renderer.push("<!--[-1-->");
										Feedback($$renderer, {
											empty: true,
											title: "Estimasi dimulai dari spesifikasi.",
											description: "Isi data kendaraan atau gunakan contoh dari backend. Hasil dan pembanding historis akan ditampilkan di sini."
										});
									}
									$$renderer.push(`<!--]--></div> `);
									if (result) {
										$$renderer.push("<!--[0-->");
										HistoricalBenchmark($$renderer, {
											data: benchmark,
											loading: benchmarkLoading,
											error: benchmarkError,
											retry: loadBenchmark
										});
									} else $$renderer.push(`<!--[-1--><div class="notice">Hasil merupakan estimasi harga penawaran historis. Kondisi fisik, servis, dan harga
                transaksi tidak tersedia dalam dataset.</div>`);
									$$renderer.push(`<!--]--></div></div>`);
								} else {
									$$renderer.push(`<!--[-1--><div class="prediction-grid"><section class="panel panel-padding"><h2 class="mb-4">Antrean kendaraan</h2> <form novalidate="">`);
									VehicleQueue($$renderer, {
										errors: batchErrors,
										limit: appState.metadata.limits.batch,
										disabled: batchBusy,
										get cars() {
											return cars;
										},
										set cars($$value) {
											cars = $$value;
											$$settled = false;
										},
										get active() {
											return active;
										},
										set active($$value) {
											active = $$value;
											$$settled = false;
										}
									});
									$$renderer.push(`<!---->`);
									$$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="form-actions section-space">`);
									Button($$renderer, {
										class: "av-btn",
										type: "submit",
										disabled: batchBusy,
										children: ($$renderer) => {
											$$renderer.push(`<!---->${escape_html("Prediksi Semua Kendaraan")}`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></div></form></section> <section class="panel"><div class="panel-head"><div><h2>Hasil prediksi batch</h2> <p>Satu transaksi untuk seluruh kendaraan valid.</p></div></div> `);
									Feedback($$renderer, {
										empty: !batchResult.length,
										title: "Belum ada hasil batch.",
										description: "Lengkapi kendaraan dalam antrean, lalu jalankan prediksi bersama.",
										children: ($$renderer) => {
											if (batchResult.length) {
												$$renderer.push(`<!--[0--><div class="panel-padding"><div class="result-label">Rentang estimasi</div> <h2 class="num section-space">`);
												CountUp($$renderer, { value: `${money(Math.min(...batchResult.map((r) => r.predicted_price)))} s.d. ${money(Math.max(...batchResult.map((r) => r.predicted_price)))}` });
												$$renderer.push(`<!----></h2> <p class="small muted">${escape_html(batchResult.length)} kendaraan diproses</p></div> <div class="table-wrap"><table><thead><tr><th>Kendaraan</th><th class="numeric">Estimasi harga</th><th>Riwayat</th></tr></thead><tbody><!--[-->`);
												const each_array_1 = ensure_array_like(batchResult);
												for (let i = 0, $$length = each_array_1.length; i < $$length; i++) {
													let row = each_array_1[i];
													$$renderer.push(`<tr><td>${escape_html(batchNames[i])}</td><td class="numeric">${escape_html(money(row.predicted_price))}</td><td>${escape_html(row.history_saved ? "Tersimpan" : "Belum tersimpan")}</td></tr>`);
												}
												$$renderer.push(`<!--]--></tbody></table></div> <div class="panel-padding"><!--[-->`);
												const each_array_2 = ensure_array_like(batchResult);
												for (let i = 0, $$length = each_array_2.length; i < $$length; i++) {
													let row = each_array_2[i];
													$$renderer.push(`<!--[-->`);
													const each_array_3 = ensure_array_like(row.warnings);
													for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
														let warning = each_array_3[$$index_2];
														$$renderer.push(`<p class="notice mb-2">${escape_html(batchNames[i])}: ${escape_html(warning)}</p>`);
													}
													$$renderer.push(`<!--]-->`);
												}
												$$renderer.push(`<!--]--></div>`);
											} else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]-->`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></section></div>`);
								}
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <p class="small muted section-space">Jika koneksi terputus saat menyimpan, periksa riwayat sebelum mengulangi prediksi agar tidak
  membuat duplikasi.</p>`);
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