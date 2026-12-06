import { At as attr, i as bind_props, s as ensure_array_like, zt as escape_html } from "./server.js";
import { a as Dialog_description, n as Dialog_title, o as Dialog_content, r as Dialog_header, t as Dialog } from "./dialog.js";
import { t as Button } from "./button.js";
import { t as appState } from "./app.svelte.js";
// src/lib/components/shared/FilterDialog.svelte
function FilterDialog($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { open = false, value, kind = "cars", onapply } = $$props;
		let draft = {};
		const ranges = [
			["production_year_min", "Tahun minimum"],
			["production_year_max", "Tahun maksimum"],
			["price_min", "Harga minimum (Rp)"],
			["price_max", "Harga maksimum (Rp)"],
			["mileage_min", "Kilometer minimum"],
			["mileage_max", "Kilometer maksimum"]
		];
		function categories(key) {
			return key === "model" && draft.brand ? appState.metadata?.brand_models[String(draft.brand)] ?? [] : appState.metadata?.features.find((f) => f.name === key)?.options ?? [];
		}
		function localTime(v) {
			if (!v) return "";
			const d = new Date(String(v));
			return isNaN(d.valueOf()) ? "" : (/* @__PURE__ */ new Date(d.valueOf() - d.getTimezoneOffset() * 6e4)).toISOString().slice(0, 16);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			if (Dialog) {
				$$renderer.push("<!--[-->");
				Dialog($$renderer, {
					get open() {
						return open;
					},
					set open($$value) {
						open = $$value;
						$$settled = false;
					},
					children: ($$renderer) => {
						if (Dialog_content) {
							$$renderer.push("<!--[-->");
							Dialog_content($$renderer, {
								class: "filter-dialog max-h-[90vh] overflow-y-auto sm:max-w-2xl",
								children: ($$renderer) => {
									if (Dialog_header) {
										$$renderer.push("<!--[-->");
										Dialog_header($$renderer, {
											children: ($$renderer) => {
												if (Dialog_title) {
													$$renderer.push("<!--[-->");
													Dialog_title($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->Filter ${escape_html(kind === "history" ? "riwayat prediksi" : "kendaraan historis")}`);
														},
														$$slots: { default: true }
													});
													$$renderer.push("<!--]-->");
												} else {
													$$renderer.push("<!--[!-->");
													$$renderer.push("<!--]-->");
												}
												if (Dialog_description) {
													$$renderer.push("<!--[-->");
													Dialog_description($$renderer, {
														children: ($$renderer) => {
															$$renderer.push(`<!---->Pilih atribut yang ingin dibatasi. Nilai minimum dan maksimum bersifat inklusif.`);
														},
														$$slots: { default: true }
													});
													$$renderer.push("<!--]-->");
												} else {
													$$renderer.push("<!--[!-->");
													$$renderer.push("<!--]-->");
												}
											},
											$$slots: { default: true }
										});
										$$renderer.push("<!--]-->");
									} else {
										$$renderer.push("<!--[!-->");
										$$renderer.push("<!--]-->");
									}
									$$renderer.push(` <form><div class="filter-grid"><!--[-->`);
									const each_array = ensure_array_like(kind === "history" ? ["brand", "model"] : [
										"brand",
										"model",
										"transmission",
										"location"
									]);
									for (let $$index_1 = 0, $$length = each_array.length; $$index_1 < $$length; $$index_1++) {
										let key = each_array[$$index_1];
										$$renderer.push(`<div class="field"><label${attr("for", `filter-${key}`)}>${escape_html({
											brand: "Merek",
											model: "Model & varian",
											transmission: "Transmisi",
											location: "Lokasi"
										}[key])}</label>`);
										$$renderer.select({
											id: `filter-${key}`,
											value: draft[key] ?? "",
											onchange: (e) => {
												draft[key] = e.currentTarget.value;
												if (key === "brand") draft.model = "";
											}
										}, ($$renderer) => {
											$$renderer.option({ value: "" }, ($$renderer) => {
												$$renderer.push(`Semua`);
											});
											$$renderer.push(`<!--[-->`);
											const each_array_1 = ensure_array_like(categories(key));
											for (let $$index = 0, $$length = each_array_1.length; $$index < $$length; $$index++) {
												let option = each_array_1[$$index];
												$$renderer.option({ value: option }, ($$renderer) => {
													$$renderer.push(`${escape_html(option)}`);
												});
											}
											$$renderer.push(`<!--]-->`);
										});
										$$renderer.push(`</div>`);
									}
									$$renderer.push(`<!--]--><!--[-->`);
									const each_array_2 = ensure_array_like(ranges.filter(([key]) => kind !== "history" || key.startsWith("price")));
									for (let $$index_2 = 0, $$length = each_array_2.length; $$index_2 < $$length; $$index_2++) {
										let [key, label] = each_array_2[$$index_2];
										$$renderer.push(`<div class="field"><label${attr("for", `filter-${key}`)}>${escape_html(label)}</label><input class="control"${attr("id", `filter-${key}`)} type="number" min="0"${attr("value", draft[key] ?? "")}/></div>`);
									}
									$$renderer.push(`<!--]-->`);
									if (kind === "history") {
										$$renderer.push(`<!--[0--><div class="field"><label for="filter-model_version">Versi model</label><input class="control" id="filter-model_version"${attr("value", draft.model_version ?? "")}${attr("placeholder", appState.metadata?.model_version)}/></div> <!--[-->`);
										const each_array_3 = ensure_array_like([["created_from", "Dari waktu"], ["created_to", "Sampai waktu"]]);
										for (let $$index_3 = 0, $$length = each_array_3.length; $$index_3 < $$length; $$index_3++) {
											let [key, label] = each_array_3[$$index_3];
											$$renderer.push(`<div class="field"><label${attr("for", `filter-${key}`)}>${escape_html(label)}</label><input class="control"${attr("id", `filter-${key}`)} type="datetime-local"${attr("value", localTime(draft[key]))}/> <p class="field-hint">Mengikuti zona waktu perangkat.</p></div>`);
										}
										$$renderer.push(`<!--]-->`);
									} else $$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--></div> `);
									$$renderer.push("<!--[-1-->");
									$$renderer.push(`<!--]--> <div class="filter-actions">`);
									Button($$renderer, {
										class: "av-btn",
										variant: "outline",
										onclick: () => draft = {},
										children: ($$renderer) => {
											$$renderer.push(`<!---->Kosongkan`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!---->`);
									Button($$renderer, {
										class: "av-btn",
										type: "submit",
										children: ($$renderer) => {
											$$renderer.push(`<!---->Terapkan filter`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></div></form>`);
								},
								$$slots: { default: true }
							});
							$$renderer.push("<!--]-->");
						} else {
							$$renderer.push("<!--[!-->");
							$$renderer.push("<!--]-->");
						}
					},
					$$slots: { default: true }
				});
				$$renderer.push("<!--]-->");
			} else {
				$$renderer.push("<!--[!-->");
				$$renderer.push("<!--]-->");
			}
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, { open });
	});
}
export { FilterDialog as t };

//# sourceMappingURL=FilterDialog.js.map