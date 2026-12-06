import { a as derived, zt as escape_html } from "../../chunks/server.js";
import { t as page } from "../../chunks/state.js";
import { n as goto } from "../../chunks/navigation.js";
import { t as Sliders_horizontal } from "../../chunks/sliders-horizontal.js";
import { t as Rotate_ccw } from "../../chunks/rotate-ccw.js";
import { t as Plus } from "../../chunks/plus.js";
import { t as PageHeader } from "../../chunks/PageHeader.js";
import { t as Metrics } from "../../chunks/Metrics.js";
import { a as number, c as Feedback, i as money } from "../../chunks/format.js";
import { t as Tabs_1 } from "../../chunks/Tabs.js";
import { t as FilterDialog } from "../../chunks/FilterDialog.js";
import { a as heatmap, c as BaseChart, o as histogram, s as scatter, t as bars } from "../../chunks/options.js";
import { t as Button } from "../../chunks/button.js";
import { a as api } from "../../chunks/app.svelte.js";
import { t as resource } from "../../chunks/resource.svelte.js";
// src/routes/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const data = resource();
		const category = resource();
		let advanced = "mileage";
		let filterOpen = false;
		let filters = derived(() => Object.fromEntries(page.url.searchParams));
		async function load(q, signal) {
			const [summary, distribution, relationships] = await Promise.all([
				api.analytics.summary(q, signal),
				api.analytics.distributions({
					...q,
					group_by: "brand",
					limit: 100
				}, signal),
				api.analytics.relationships(q, signal)
			]);
			return {
				summary: summary.data,
				distribution: distribution.data,
				relationships: relationships.data
			};
		}
		function reload() {
			data.load((signal) => load(filters(), signal));
		}
		function apply(q) {
			const params = new URLSearchParams();
			for (const [k, v] of Object.entries(q)) if (v !== null && v !== void 0 && v !== "") params.set(k, String(v));
			goto("/?" + params, { reset: false });
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			PageHeader($$renderer, {
				title: "Dashboard",
				description: "Ringkasan karakteristik dan harga kendaraan berdasarkan data historis.",
				children: ($$renderer) => {
					Button($$renderer, {
						href: "/prediction",
						class: "av-btn",
						children: ($$renderer) => {
							Plus($$renderer, { size: 15 });
							$$renderer.push(`<!---->Prediksi Harga`);
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> <div class="toolbar"><span class="small muted">Listing historis</span> `);
			if (Object.keys(filters()).length) {
				$$renderer.push(`<!--[0--><span class="tag accent">Filter aktif</span> `);
				Button($$renderer, {
					class: "av-btn",
					variant: "ghost",
					onclick: () => goto("/"),
					children: ($$renderer) => {
						Rotate_ccw($$renderer, {
							size: 14,
							"aria-hidden": "true"
						});
						$$renderer.push(`<!---->Reset`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!---->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="toolbar-spacer">`);
			Button($$renderer, {
				class: "av-btn",
				variant: "outline",
				onclick: () => filterOpen = true,
				children: ($$renderer) => {
					Sliders_horizontal($$renderer, {
						size: 14,
						"aria-hidden": "true"
					});
					$$renderer.push(`<!---->Filter data`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----></div></div> `);
			Feedback($$renderer, {
				loading: data.loading,
				error: data.error,
				retry: reload,
				children: ($$renderer) => {
					if (data.data) {
						$$renderer.push("<!--[0-->");
						const d = data.data;
						const s = d.summary;
						Metrics($$renderer, { items: [
							{
								label: "Kendaraan historis",
								value: number(s.total_cars),
								hint: `${number(s.brands)} merek, ${number(s.models)} varian`
							},
							{
								label: "Rata-rata harga",
								value: money(s.average_price),
								hint: "Seluruh hasil filter"
							},
							{
								label: "Median harga",
								value: money(s.median_price),
								hint: "Titik tengah harga listing"
							},
							{
								label: "Rentang harga",
								value: `${money(s.minimum_price)} s.d. ${money(s.maximum_price)}`,
								hint: "Minimum hingga maksimum",
								small: true
							}
						] });
						$$renderer.push(`<!----> `);
						Feedback($$renderer, {
							empty: s.total_cars === 0,
							title: "Tidak ada kendaraan yang sesuai filter.",
							description: "Perluas rentang atau kosongkan filter untuk melihat data historis.",
							children: ($$renderer) => {
								if (s.total_cars) {
									$$renderer.push(`<!--[0--><div class="dashboard-charts"><section class="panel"><div class="panel-head"><div><h2>Distribusi harga kendaraan</h2> <p>${escape_html(number(s.total_cars))} observasi, harga penawaran dalam Rupiah</p></div></div> <div class="chart-wrap">`);
									BaseChart($$renderer, {
										options: histogram(d.distribution.price_distribution),
										label: "Histogram distribusi harga kendaraan historis",
										height: 310
									});
									$$renderer.push(`<!----></div> <p class="chart-caption">Frekuensi kendaraan pada setiap interval harga.</p></section> <section class="panel"><div class="panel-head"><div><h2>Harga menurut merek</h2> <p>Rata-rata harga (maksimum 10 merek ditampilkan)</p></div></div> <div class="chart-wrap">`);
									BaseChart($$renderer, {
										options: bars(d.distribution.groups),
										label: "Rata-rata harga historis berdasarkan merek",
										height: 310
									});
									$$renderer.push(`<!----></div> <p class="chart-caption">Komposisi model dan tahun memengaruhi perbedaan harga.</p></section></div> <section class="section-space"><div class="section-head"><div><h2>Melihat data lebih dekat</h2> <p class="small muted">Hubungan dan komposisi kendaraan dalam dataset.</p></div></div> `);
									Tabs_1($$renderer, {
										items: [
											{
												value: "mileage",
												label: "Jarak tempuh"
											},
											{
												value: "year",
												label: "Tahun produksi"
											},
											{
												value: "brand",
												label: "Komposisi merek"
											},
											{
												value: "correlation",
												label: "Korelasi"
											}
										],
										get value() {
											return advanced;
										},
										set value($$value) {
											advanced = $$value;
											$$settled = false;
										},
										children: ($$renderer) => {
											$$renderer.push(`<div class="grid-2"><div class="panel panel-padding">`);
											if (advanced === "mileage") {
												$$renderer.push("<!--[0-->");
												BaseChart($$renderer, {
													options: scatter(d.relationships.scatter.points),
													label: "Hubungan jarak tempuh dengan harga"
												});
											} else if (advanced === "correlation") {
												$$renderer.push("<!--[1-->");
												BaseChart($$renderer, {
													options: heatmap(d.relationships.correlations),
													label: "Korelasi numerik tahun produksi, kilometer dan harga"
												});
											} else {
												$$renderer.push("<!--[-1-->");
												Feedback($$renderer, {
													loading: category.loading,
													error: category.error,
													retry: () => category.load((signal) => api.analytics.distributions({
														...filters(),
														group_by: advanced === "year" ? "production_year" : "brand",
														limit: 100
													}, signal)),
													children: ($$renderer) => {
														if (category.data) {
															$$renderer.push("<!--[0-->");
															BaseChart($$renderer, {
																options: bars(category.data.data.groups, "count"),
																label: advanced === "year" ? "Jumlah kendaraan berdasarkan tahun produksi" : "Jumlah kendaraan berdasarkan merek"
															});
														} else $$renderer.push("<!--[-1-->");
														$$renderer.push(`<!--]-->`);
													},
													$$slots: { default: true }
												});
											}
											$$renderer.push(`<!--]--></div> <div class="panel panel-padding"><h2>Konteks di balik angka</h2> `);
											if (s.most_listed_brands[0]) $$renderer.push(`<!--[0--><p class="prose section-space"><strong>${escape_html(s.most_listed_brands[0].category)}</strong> memiliki listing terbanyak
                    pada hasil filter, sebanyak <strong>${escape_html(number(s.most_listed_brands[0].count))}</strong> kendaraan.</p>`);
											else $$renderer.push("<!--[-1-->");
											$$renderer.push(`<!--]--> <div class="divider"></div> <p class="prose">Rata-rata jarak tempuh ${escape_html(number(s.average_mileage))} km. Tahun produksi mencakup ${escape_html(s.year_min)} s.d. ${escape_html(s.year_max)}.</p> <div class="notice section-space">Tahun produksi menunjukkan kelompok kendaraan, bukan waktu pencatatan harga. Data
                  ini tidak menggambarkan pergerakan pasar real-time.</div></div></div>`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></section>`);
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			FilterDialog($$renderer, {
				value: filters(),
				onapply: apply,
				get open() {
					return filterOpen;
				},
				set open($$value) {
					filterOpen = $$value;
					$$settled = false;
				}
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