import { At as attr, s as ensure_array_like, zt as escape_html } from "../../../chunks/server.js";
import { t as Button } from "../../../chunks/button.js";
import { t as Plus } from "../../../chunks/plus.js";
import { i as Trash, n as VehicleField, r as Input, t as VehicleForm } from "../../../chunks/VehicleForm.js";
import { t as PageHeader } from "../../../chunks/PageHeader.js";
import { c as Feedback, r as labels } from "../../../chunks/format.js";
import "../../../chunks/options.js";
import { r as loadMetadata, t as appState } from "../../../chunks/app.svelte.js";
// src/routes/simulation/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let baseline = {};
		let errors = {};
		let scenarios = [{
			name: "Skenario 1",
			fields: [{
				key: "mileage",
				value: void 0
			}]
		}];
		let scenarioErrors = {};
		let busy = false;
		function add() {
			if (scenarios.length < (appState.metadata?.limits.scenarios ?? 0)) scenarios = [...scenarios, {
				name: `Skenario ${scenarios.length + 1}`,
				fields: [{
					key: "mileage",
					value: void 0
				}]
			}];
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			PageHeader($$renderer, {
				title: "Simulasi Harga",
				description: "Lihat perubahan estimasi saat spesifikasi kendaraan diubah melalui skenario."
			});
			$$renderer.push(`<!----> `);
			Feedback($$renderer, {
				loading: appState.metadataLoading && !appState.metadata,
				error: appState.metadataError,
				retry: loadMetadata,
				children: ($$renderer) => {
					if (appState.metadata) {
						$$renderer.push(`<!--[0--><form novalidate=""><div class="grid-2"><section class="panel panel-padding"><div class="section-head"><h2>Spesifikasi awal</h2> `);
						Button($$renderer, {
							class: "av-btn",
							variant: "outline",
							disabled: busy,
							onclick: () => {
								if (appState.metadata) baseline = { ...appState.metadata.examples.request };
							},
							children: ($$renderer) => {
								$$renderer.push(`<!---->Gunakan Contoh`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div> `);
						VehicleForm($$renderer, {
							errors,
							offer: false,
							disabled: busy,
							get value() {
								return baseline;
							},
							set value($$value) {
								baseline = $$value;
								$$settled = false;
							}
						});
						$$renderer.push(`<!----></section> <section class="panel panel-padding"><div class="section-head"><div><h2>Skenario perubahan</h2> <p class="small muted">Maksimum ${escape_html(appState.metadata.limits.scenarios)} skenario · Tanpa mengubah target harga</p></div></div> <!--[-->`);
						const each_array = ensure_array_like(scenarios);
						for (let i = 0, $$length = each_array.length; i < $$length; i++) {
							let row = each_array[i];
							$$renderer.push(`<div class="scenario-row"><div class="scenario-head"><label class="sr-only"${attr("for", `scenario-name-${i}`)}>Nama skenario ${escape_html(i + 1)}</label>`);
							Input($$renderer, {
								id: `scenario-name-${i}`,
								required: true,
								maxlength: 100,
								disabled: busy,
								get value() {
									return row.name;
								},
								set value($$value) {
									row.name = $$value;
									$$settled = false;
								}
							});
							$$renderer.push(`<!----><button type="button" class="icon-button"${attr("disabled", scenarios.length === 1, true)}${attr("aria-label", `Hapus ${row.name}`)}>`);
							Trash($$renderer, { size: 16 });
							$$renderer.push(`<!----></button></div> <!--[-->`);
							const each_array_1 = ensure_array_like(row.fields);
							for (let j = 0, $$length = each_array_1.length; j < $$length; j++) {
								let field = each_array_1[j];
								const feature = appState.metadata.features.find((f) => f.name === field.key);
								$$renderer.push(`<div class="fields" style="margin-bottom:16px"><div class="field"><label${attr("for", `scenario-field-${i}-${j}`)}>Atribut yang diubah</label>`);
								$$renderer.select({
									id: `scenario-field-${i}-${j}`,
									value: field.key,
									disabled: busy,
									onchange: (e) => {
										field.key = e.currentTarget.value;
										field.value = void 0;
									}
								}, ($$renderer) => {
									$$renderer.push(`<!--[-->`);
									const each_array_2 = ensure_array_like(appState.metadata.features);
									for (let $$index = 0, $$length = each_array_2.length; $$index < $$length; $$index++) {
										let f = each_array_2[$$index];
										$$renderer.option({ value: f.name }, ($$renderer) => {
											$$renderer.push(`${escape_html(labels[f.name] ?? f.label)}`);
										});
									}
									$$renderer.push(`<!--]-->`);
								});
								$$renderer.push(`</div> `);
								if (feature) {
									$$renderer.push("<!--[0-->");
									VehicleField($$renderer, {
										feature,
										id: `scenario-value-${i}-${j}`,
										disabled: busy,
										error: scenarioErrors[i]?.[field.key],
										options: field.key === "model" ? appState.metadata.brand_models[String(row.fields.find((f) => f.key === "brand")?.value ?? baseline.brand)] ?? [] : void 0,
										get value() {
											return field.value;
										},
										set value($$value) {
											field.value = $$value;
											$$settled = false;
										}
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--></div> `);
								if (row.fields.length > 1) {
									$$renderer.push("<!--[0-->");
									Button($$renderer, {
										class: "av-btn",
										variant: "ghost",
										disabled: busy,
										onclick: () => row.fields = row.fields.filter((_, k) => k !== j),
										children: ($$renderer) => {
											$$renderer.push(`<!---->Hapus perubahan`);
										},
										$$slots: { default: true }
									});
								} else $$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]-->`);
							}
							$$renderer.push(`<!--]-->`);
							Button($$renderer, {
								class: "av-btn",
								variant: "outline",
								disabled: row.fields.length >= appState.metadata.features.length,
								onclick: () => {
									const f = appState.metadata?.features.find((f) => !row.fields.some((v) => v.key === f.name));
									if (f) row.fields = [...row.fields, {
										key: f.name,
										value: void 0
									}];
								},
								children: ($$renderer) => {
									$$renderer.push(`<!---->Tambah perubahan`);
								},
								$$slots: { default: true }
							});
							$$renderer.push(`<!----><!--[-->`);
							const each_array_3 = ensure_array_like(Object.entries(scenarioErrors[i] ?? {}).filter(([key]) => !row.fields.some((f) => f.key === key)));
							for (let $$index_2 = 0, $$length = each_array_3.length; $$index_2 < $$length; $$index_2++) {
								let [key, message] = each_array_3[$$index_2];
								$$renderer.push(`<p class="field-error">${escape_html(labels[key] ?? key)}: ${escape_html(message)}</p>`);
							}
							$$renderer.push(`<!--]--></div>`);
						}
						$$renderer.push(`<!--]--> <div class="inline-actions section-space">`);
						Button($$renderer, {
							class: "av-btn",
							variant: "outline",
							onclick: add,
							disabled: scenarios.length >= appState.metadata.limits.scenarios,
							children: ($$renderer) => {
								Plus($$renderer, {});
								$$renderer.push(`<!---->Tambah skenario`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div> <p class="notice section-space">Perubahan estimasi merupakan hasil perhitungan model berdasarkan skenario yang
            diberikan. Hubungan sebab-akibat belum dibuktikan.</p> `);
						$$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]--> <div class="form-actions section-space">`);
						Button($$renderer, {
							type: "submit",
							class: "av-btn",
							disabled: busy,
							children: ($$renderer) => {
								$$renderer.push(`<!---->${escape_html("Jalankan Simulasi")}`);
							},
							$$slots: { default: true }
						});
						$$renderer.push(`<!----></div></section></div></form> `);
						$$renderer.push("<!--[-1-->");
						$$renderer.push(`<!--]-->`);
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