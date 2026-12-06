import { zt as escape_html } from "../../../chunks/server.js";
import { t as Button } from "../../../chunks/button.js";
import { t as PageHeader } from "../../../chunks/PageHeader.js";
import { c as Feedback } from "../../../chunks/format.js";
import { t as Tabs_1 } from "../../../chunks/Tabs.js";
import { t as VehicleQueue } from "../../../chunks/VehicleQueue.js";
import { t as VehicleForm } from "../../../chunks/VehicleForm.js";
import "../../../chunks/options.js";
import { r as loadMetadata, t as appState } from "../../../chunks/app.svelte.js";
// src/routes/comparison/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let mode = "vehicles";
		let cars = [{
			name: "Kendaraan 1",
			vehicle: {}
		}];
		let active = 0;
		let errors = {};
		let busy = false;
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			PageHeader($$renderer, {
				title: "Perbandingan Mobil",
				description: "Bandingkan spesifikasi, estimasi, dan posisi harga penawaran dengan dasar yang sama."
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
								value: "vehicles",
								label: "Perbandingan kendaraan"
							}, {
								value: "offer",
								label: "Evaluasi penawaran"
							}],
							get value() {
								return mode;
							},
							set value($$value) {
								mode = $$value;
								$$settled = false;
							},
							children: ($$renderer) => {
								$$renderer.push(`<div class="grid-2"><section class="panel panel-padding"><h2 style="margin-bottom:20px">${escape_html(mode === "vehicles" ? "Kendaraan pembanding" : "Spesifikasi & penawaran")}</h2> <form novalidate="">`);
								if (mode === "vehicles") {
									$$renderer.push("<!--[0-->");
									VehicleQueue($$renderer, {
										errors,
										limit: appState.metadata.limits.comparison,
										disabled: busy,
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
								} else {
									$$renderer.push(`<!--[-1--><div class="inline-actions" style="margin-bottom:20px">`);
									Button($$renderer, {
										class: "av-btn",
										variant: "outline",
										disabled: busy,
										onclick: () => {
											if (appState.metadata) cars[0].vehicle = { ...appState.metadata.examples.request };
										},
										children: ($$renderer) => {
											$$renderer.push(`<!---->Gunakan Contoh`);
										},
										$$slots: { default: true }
									});
									$$renderer.push(`<!----></div> `);
									VehicleForm($$renderer, {
										errors: errors[0],
										prefix: "offer",
										disabled: busy,
										get value() {
											return cars[0].vehicle;
										},
										set value($$value) {
											cars[0].vehicle = $$value;
											$$settled = false;
										}
									});
									$$renderer.push(`<!---->`);
								}
								$$renderer.push(`<!--]-->`);
								$$renderer.push("<!--[-1-->");
								$$renderer.push(`<!--]--> <div class="form-actions section-space">`);
								Button($$renderer, {
									type: "submit",
									class: "av-btn",
									disabled: busy,
									children: ($$renderer) => {
										$$renderer.push(`<!---->${escape_html(mode === "offer" ? "Evaluasi Penawaran" : "Bandingkan Kendaraan")}`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></div></form></section> <section class="panel panel-padding"><h2>Perbandingan estimasi</h2> `);
								Feedback($$renderer, {
									empty: true,
									title: "Perbandingan dengan dasar yang setara.",
									description: "Lengkapi kendaraan atau masukkan satu kendaraan beserta harga penawarannya.",
									children: ($$renderer) => {
										$$renderer.push("<!--[-1-->");
										$$renderer.push(`<!--]-->`);
									},
									$$slots: { default: true }
								});
								$$renderer.push(`<!----></section></div> `);
								$$renderer.push("<!--[-1-->");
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