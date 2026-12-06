import { a as derived, zt as escape_html } from "../../../../chunks/server.js";
import { t as page } from "../../../../chunks/state.js";
import { n as goto } from "../../../../chunks/navigation.js";
import { t as PageHeader } from "../../../../chunks/PageHeader.js";
import { a as number, c as Feedback, i as money } from "../../../../chunks/format.js";
import { t as Specifications } from "../../../../chunks/Specifications.js";
import { t as CountUp } from "../../../../chunks/CountUp.js";
import { t as Button } from "../../../../chunks/button.js";
import { a as api, t as appState } from "../../../../chunks/app.svelte.js";
import { t as resource } from "../../../../chunks/resource.svelte.js";
// src/lib/utils/vehicle.ts
function validateVehicle(draft, meta) {
	const clean = {};
	const errors = {};
	for (const f of meta.features) {
		const v = draft[f.name];
		if (v === void 0 || v === null || v === "") {
			errors[f.name] = "Field ini wajib diisi.";
			continue;
		}
		if (f.data_type === "integer") {
			if (typeof v !== "number" || !Number.isFinite(v) || !Number.isInteger(v)) errors[f.name] = "Gunakan angka bulat.";
			else if (f.min_value !== null && v < f.min_value || f.max_value !== null && v > f.max_value) errors[f.name] = "Nilai di luar batas yang diizinkan.";
		}
		if (f.options.length && !f.options.includes(v)) errors[f.name] = "Pilih nilai yang tersedia.";
		clean[f.name] = v;
	}
	if (draft.brand && draft.model && !meta.brand_models[String(draft.brand)]?.includes(String(draft.model))) errors.model = "Pilih varian yang sesuai dengan merek.";
	if (draft.offered_price !== void 0 && draft.offered_price !== null && draft.offered_price !== "") {
		const v = Number(draft.offered_price);
		if (!Number.isFinite(v) || v <= 0 || v > 1e15) errors.offered_price = "Harga penawaran harus positif dan maksimal 1e15.";
		else clean.offered_price = v;
	}
	return {
		value: Object.keys(errors).length ? null : clean,
		errors
	};
}
// src/routes/cars/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const data = resource();
		let back = derived(() => "/cars" + ((page.url.searchParams.get("from") ?? "").startsWith("?") ? page.url.searchParams.get("from") : ""));
		let valid = derived(() => !!(data.data && appState.metadata && validateVehicle(data.data.data.source_data, appState.metadata).value));
		function carry(path) {
			if (data.data) {
				appState.draft = { ...data.data.data.source_data };
				goto(path);
			}
		}
		PageHeader($$renderer, {
			title: "Detail Kendaraan",
			description: "Spesifikasi dan harga penawaran dari dataset historis.",
			children: ($$renderer) => {
				Button($$renderer, {
					class: "av-btn",
					variant: "outline",
					href: back(),
					children: ($$renderer) => {
						$$renderer.push(`<!---->Kembali ke Eksplorasi`);
					},
					$$slots: { default: true }
				});
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		Feedback($$renderer, {
			loading: data.loading,
			error: data.error,
			retry: () => data.load((signal) => api.cars.detail(page.params.id ?? "", signal)),
			children: ($$renderer) => {
				if (data.data) {
					$$renderer.push("<!--[0-->");
					const car = data.data.data;
					$$renderer.push(`<div class="grid-2"><section class="panel panel-padding"><h2>${escape_html(car.brand)} ${escape_html(car.model)}</h2> <p class="small muted num">Listing historis #${escape_html(car.id)}</p> <p class="vehicle-facts">${escape_html(car.production_year)}, ${escape_html(number(car.mileage))} km, ${escape_html(car.transmission)}, ${escape_html(car.location)}</p> <div class="divider"></div> <p class="small muted">Harga historis</p> <div class="detail-price">`);
					CountUp($$renderer, { value: money(car.price) });
					$$renderer.push(`<!----></div> <p class="notice section-space">Harga berasal dari listing dataset. Kendaraan ini bukan inventaris yang dijual oleh
          AutoValue.</p> <div class="inline-actions section-space">`);
					Button($$renderer, {
						class: "av-btn",
						disabled: !valid(),
						onclick: () => carry("/prediction"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Prediksi Kendaraan Ini`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!---->`);
					Button($$renderer, {
						class: "av-btn",
						variant: "outline",
						disabled: !valid(),
						onclick: () => carry("/comparison"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Bandingkan`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!---->`);
					Button($$renderer, {
						class: "av-btn",
						variant: "outline",
						disabled: !valid(),
						onclick: () => carry("/simulation"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Simulasikan`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div> `);
					if (!valid()) {
						$$renderer.push(`<!--[0--><p class="small muted section-space">Spesifikasi atau kategori belum memenuhi dukungan model aktif. Tinjau dan lengkapi input
            di form sebelum memprediksi.</p> `);
						Button($$renderer, {
							class: "av-btn",
							variant: "outline",
							onclick: () => carry("/prediction"),
							children: ($$renderer) => {
								$$renderer.push(`<!---->Lengkapi di Form`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!---->`);
					} else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></section> <section class="panel panel-padding"><h2 class="mb-6">Spesifikasi dari sumber</h2> `);
					Specifications($$renderer, { vehicle: car.source_data });
					$$renderer.push(`<!----></section></div>`);
				} else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]-->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!---->`);
	});
}
export { _page as default };

//# sourceMappingURL=_page.svelte.js.map