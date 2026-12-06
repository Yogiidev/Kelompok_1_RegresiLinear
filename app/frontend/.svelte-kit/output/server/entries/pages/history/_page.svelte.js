import { At as attr, a as derived, s as ensure_array_like, zt as escape_html } from "../../../chunks/server.js";
import { i as onDestroy, t as Button } from "../../../chunks/button.js";
import { t as page } from "../../../chunks/state.js";
import { n as goto } from "../../../chunks/navigation.js";
import { t as Search } from "../../../chunks/search.js";
import { t as Sliders_horizontal } from "../../../chunks/sliders-horizontal.js";
import { t as Rotate_ccw } from "../../../chunks/rotate-ccw.js";
import { t as Plus } from "../../../chunks/plus.js";
import { t as PageHeader } from "../../../chunks/PageHeader.js";
import { a as number, c as Feedback, i as money, n as date } from "../../../chunks/format.js";
import { t as FilterDialog } from "../../../chunks/FilterDialog.js";
import { t as Metrics } from "../../../chunks/Metrics.js";
import { t as Pagination } from "../../../chunks/Pagination.js";
import { a as api } from "../../../chunks/app.svelte.js";
import { t as resource } from "../../../chunks/resource.svelte.js";
// src/routes/history/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const data = resource();
		let filters = derived(() => Object.fromEntries(page.url.searchParams));
		let filterOpen = false;
		let timer;
		function update(q) {
			const params = new URLSearchParams();
			for (const [k, v] of Object.entries({
				...filters(),
				...q
			})) if (v !== null && v !== void 0 && v !== "") params.set(k, String(v));
			goto("/history?" + params, { reset: false });
		}
		function reload() {
			data.load((signal) => api.history.list(filters(), signal));
		}
		onDestroy(() => clearTimeout(timer));
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			PageHeader($$renderer, {
				title: "Riwayat Prediksi",
				description: "Hasil estimasi yang tersimpan, beserta snapshot kendaraan dan versi model.",
				children: ($$renderer) => {
					Button($$renderer, {
						class: "av-btn",
						href: "/prediction",
						children: ($$renderer) => {
							Plus($$renderer, {});
							$$renderer.push(`<!---->Buat Prediksi`);
						},
						$$slots: { default: true }
					});
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			if (data.data && !data.loading && !data.error) {
				$$renderer.push("<!--[0-->");
				Metrics($$renderer, { items: [
					{
						label: "Prediksi tersimpan",
						value: number(data.data.pagination.total),
						hint: "Seluruh hasil filter"
					},
					{
						label: "Rata-rata estimasi",
						value: money(data.data.summary.average_prediction)
					},
					{
						label: "Estimasi minimum",
						value: money(data.data.summary.minimum_prediction)
					},
					{
						label: "Estimasi maksimum",
						value: money(data.data.summary.maximum_prediction)
					}
				] });
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--> <div class="toolbar"><div class="search">`);
			Search($$renderer, {});
			$$renderer.push(`<!----><input type="search" aria-label="Cari riwayat" placeholder="Cari kode, merek, atau model…"${attr("maxlength", 160)}${attr("value", filters().q ?? "")}/></div> `);
			Button($$renderer, {
				variant: "outline",
				class: "av-btn",
				onclick: () => filterOpen = true,
				children: ($$renderer) => {
					Sliders_horizontal($$renderer, {});
					$$renderer.push(`<!---->Filter riwayat`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
			if (Object.keys(filters()).length) {
				$$renderer.push("<!--[0-->");
				Button($$renderer, {
					variant: "ghost",
					class: "av-btn",
					onclick: () => goto("/history"),
					children: ($$renderer) => {
						Rotate_ccw($$renderer, {});
						$$renderer.push(`<!---->Reset`);
					},
					$$slots: { default: true }
				});
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]--></div> `);
			Feedback($$renderer, {
				loading: data.loading,
				error: data.error,
				retry: reload,
				children: ($$renderer) => {
					if (data.data) {
						$$renderer.push(`<!--[0--><section class="panel">`);
						Feedback($$renderer, {
							empty: !data.data.data.length,
							title: Object.keys(filters()).length ? "Tidak ada riwayat yang sesuai filter." : "Belum ada riwayat prediksi.",
							description: "Riwayat ditampilkan setelah hasil prediksi berhasil disimpan di MySQL.",
							children: ($$renderer) => {
								if (!data.data.data.length) {
									$$renderer.push("<!--[0-->");
									Button($$renderer, {
										class: "av-btn",
										href: "/prediction",
										children: ($$renderer) => {
											$$renderer.push(`<!---->Buat Prediksi`);
										},
										$$slots: { default: true }
									});
								} else {
									$$renderer.push(`<!--[-1--><div class="table-wrap"><table><thead><tr><th>Kendaraan / kode</th><th>Waktu prediksi</th><th class="numeric">Estimasi harga</th><th class="numeric">Penawaran</th><th>Versi model</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody><!--[-->`);
									const each_array = ensure_array_like(data.data.data);
									for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
										let row = each_array[$$index];
										$$renderer.push(`<tr><td><a class="cell-main text-link"${attr("href", `/history/${row.id}?from=${encodeURIComponent(page.url.search)}`)}>${escape_html(row.input_data.brand)}
                        ${escape_html(row.input_data.model)}</a> <div class="cell-sub"${attr("title", row.prediction_code)}>${escape_html(row.prediction_code.slice(0, 17))}…</div></td><td>${escape_html(date(row.created_at))}</td><td class="numeric">${escape_html(money(row.predicted_price))}</td><td class="numeric">${escape_html(money(row.offered_price))}</td><td class="small muted">${escape_html(row.result_metadata.model.version)}</td><td><a class="text-link"${attr("href", `/history/${row.id}?from=${encodeURIComponent(page.url.search)}`)}>Detail</a></td></tr>`);
									}
									$$renderer.push(`<!--]--></tbody></table></div>`);
								}
								$$renderer.push(`<!--]-->`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
						Pagination($$renderer, {
							data: data.data.pagination,
							onchange: (p) => update({ page: p })
						});
						$$renderer.push(`<!----></section> <p class="small muted section-space">Riwayat bersifat global untuk aplikasi. Waktu ditampilkan mengikuti zona perangkat.</p>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			FilterDialog($$renderer, {
				value: filters(),
				kind: "history",
				onapply: update,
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