import { At as attr, a as derived, s as ensure_array_like, zt as escape_html } from "../../../chunks/server.js";
import { i as onDestroy, t as Button } from "../../../chunks/button.js";
import { t as page } from "../../../chunks/state.js";
import { n as goto } from "../../../chunks/navigation.js";
import { t as Search } from "../../../chunks/search.js";
import { t as Sliders_horizontal } from "../../../chunks/sliders-horizontal.js";
import { t as Rotate_ccw } from "../../../chunks/rotate-ccw.js";
import { t as PageHeader } from "../../../chunks/PageHeader.js";
import { a as number, c as Feedback, i as money } from "../../../chunks/format.js";
import { t as FilterDialog } from "../../../chunks/FilterDialog.js";
import { t as Pagination } from "../../../chunks/Pagination.js";
import { a as api } from "../../../chunks/app.svelte.js";
import { t as resource } from "../../../chunks/resource.svelte.js";
// src/routes/cars/+page.svelte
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
			goto("/cars?" + params, { reset: false });
		}
		function reload() {
			data.load((signal) => api.cars.list(filters(), signal));
		}
		onDestroy(() => clearTimeout(timer));
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			PageHeader($$renderer, {
				title: "Eksplorasi Mobil",
				description: "Telusuri listing historis yang menjadi dasar estimasi dan analisis harga."
			});
			$$renderer.push(`<!----> <div class="toolbar"><div class="search">`);
			Search($$renderer, {});
			$$renderer.push(`<!----><input type="search" aria-label="Cari kendaraan" placeholder="Cari merek, model, atau lokasi…"${attr("maxlength", 160)}${attr("value", filters().q ?? "")}/></div> `);
			$$renderer.select({
				"aria-label": "Urutkan berdasarkan",
				value: filters().sort_by ?? "id",
				onchange: (e) => update({
					sort_by: e.currentTarget.value,
					page: 1
				})
			}, ($$renderer) => {
				$$renderer.push(`<!--[-->`);
				const each_array = ensure_array_like([
					["id", "Urutan sumber"],
					["price", "Harga"],
					["production_year", "Tahun"],
					["mileage", "Jarak tempuh"],
					["brand", "Merek"],
					["model", "Model"]
				]);
				for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
					let [value, label] = each_array[$$index];
					$$renderer.option({ value }, ($$renderer) => {
						$$renderer.push(`${escape_html(label)}`);
					});
				}
				$$renderer.push(`<!--]-->`);
			});
			$$renderer.select({
				"aria-label": "Arah urutan",
				value: filters().sort_order ?? "asc",
				onchange: (e) => update({
					sort_order: e.currentTarget.value,
					page: 1
				})
			}, ($$renderer) => {
				$$renderer.option({ value: "asc" }, ($$renderer) => {
					$$renderer.push(`Menaik`);
				});
				$$renderer.option({ value: "desc" }, ($$renderer) => {
					$$renderer.push(`Menurun`);
				});
			});
			Button($$renderer, {
				variant: "outline",
				class: "av-btn",
				onclick: () => filterOpen = true,
				children: ($$renderer) => {
					Sliders_horizontal($$renderer, {});
					$$renderer.push(`<!---->Filter`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
			if (Object.keys(filters()).length) {
				$$renderer.push("<!--[0-->");
				Button($$renderer, {
					variant: "ghost",
					class: "av-btn",
					onclick: () => goto("/cars"),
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
						$$renderer.push(`<!--[0--><p class="search-result-count">${escape_html(number(data.data.pagination.total))} kendaraan ditemukan · Data listing historis</p> <section class="panel">`);
						Feedback($$renderer, {
							empty: !data.data.data.length,
							title: "Tidak ada kendaraan yang sesuai filter.",
							description: "Gunakan kata pencarian lain atau perluas rentang atribut.",
							children: ($$renderer) => {
								$$renderer.push(`<div class="table-wrap"><table><thead><tr><th>Kendaraan</th><th>Tahun</th><th class="numeric">Jarak tempuh</th><th>Transmisi</th><th>Lokasi</th><th class="numeric">Harga historis</th><th><span class="sr-only">Aksi</span></th></tr></thead><tbody><!--[-->`);
								const each_array_1 = ensure_array_like(data.data.data);
								for (let $$index_1 = 0, $$length = each_array_1.length; $$index_1 < $$length; $$index_1++) {
									let car = each_array_1[$$index_1];
									$$renderer.push(`<tr><td><a class="cell-main text-link"${attr("href", `/cars/${car.id}?from=${encodeURIComponent(page.url.search)}`)}>${escape_html(car.brand)}
                      ${escape_html(car.model)}</a> <div class="cell-sub">Listing #${escape_html(car.id)}</div></td><td class="num">${escape_html(car.production_year)}</td><td class="numeric">${escape_html(number(car.mileage))} km</td><td>${escape_html(car.transmission)}</td><td>${escape_html(car.location)}</td><td class="numeric">${escape_html(money(car.price))}</td><td><a class="text-link"${attr("href", `/cars/${car.id}?from=${encodeURIComponent(page.url.search)}`)}>Detail</a></td></tr>`);
								}
								$$renderer.push(`<!--]--></tbody></table></div>`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
						Pagination($$renderer, {
							data: data.data.pagination,
							onchange: (p) => update({ page: p })
						});
						$$renderer.push(`<!----></section>`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]-->`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----> `);
			FilterDialog($$renderer, {
				value: filters(),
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