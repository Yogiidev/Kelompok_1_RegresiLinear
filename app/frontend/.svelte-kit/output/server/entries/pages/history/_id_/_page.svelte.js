import { a as derived, s as ensure_array_like, zt as escape_html } from "../../../../chunks/server.js";
import { t as page } from "../../../../chunks/state.js";
import { n as goto } from "../../../../chunks/navigation.js";
import { t as PageHeader } from "../../../../chunks/PageHeader.js";
import { c as Feedback, i as money, n as date, o as percent, s as position } from "../../../../chunks/format.js";
import { t as Specifications } from "../../../../chunks/Specifications.js";
import { t as CountUp } from "../../../../chunks/CountUp.js";
import { t as Button } from "../../../../chunks/button.js";
import { a as api, t as appState } from "../../../../chunks/app.svelte.js";
import { t as resource } from "../../../../chunks/resource.svelte.js";
// src/routes/history/[id]/+page.svelte
function _page($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const data = resource();
		let back = derived(() => "/history" + ((page.url.searchParams.get("from") ?? "").startsWith("?") ? page.url.searchParams.get("from") : ""));
		function carry(path) {
			if (data.data) {
				appState.draft = { ...data.data.data.input_data };
				goto(path);
			}
		}
		PageHeader($$renderer, {
			title: "Detail Riwayat",
			description: "Snapshot hasil estimasi yang tersimpan pada saat prediksi dibuat.",
			children: ($$renderer) => {
				Button($$renderer, {
					class: "av-btn",
					variant: "outline",
					href: back(),
					children: ($$renderer) => {
						$$renderer.push(`<!---->Kembali ke Riwayat`);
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
			retry: () => data.load((signal) => api.history.detail(page.params.id ?? "", signal)),
			children: ($$renderer) => {
				if (data.data) {
					$$renderer.push("<!--[0-->");
					const row = data.data.data;
					$$renderer.push(`<div class="grid-2"><section class="price-result"><div class="result-label">Estimasi tersimpan</div> <h2 class="section-space">${escape_html(row.input_data.brand)} ${escape_html(row.input_data.model)}</h2> <div class="price">`);
					CountUp($$renderer, { value: money(row.predicted_price) });
					$$renderer.push(`<!----></div> <p class="small muted">${escape_html(date(row.created_at))}</p> <div class="divider"></div> <dl class="spec-list"><div><dt>Kode prediksi</dt> <dd class="small">${escape_html(row.prediction_code)}</dd></div> <div><dt>Versi model</dt> <dd>${escape_html(row.result_metadata.model.version)}</dd></div> <div><dt>Harga penawaran</dt> <dd>${escape_html(money(row.offered_price))}</dd></div> <div><dt>Posisi penawaran</dt> <dd>${escape_html(row.market_comparison_status ? position(row.market_comparison_status) : "-")}</dd></div> `);
					if (row.price_difference !== null) $$renderer.push(`<!--[0--><div><dt>Selisih penawaran</dt> <dd>${escape_html(money(row.price_difference))} (${escape_html(percent(row.price_difference_percentage))})</dd></div>`);
					else $$renderer.push("<!--[-1-->");
					$$renderer.push(`<!--]--></dl> <!--[-->`);
					const each_array = ensure_array_like(row.result_metadata.warnings);
					for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
						let warning = each_array[$$index];
						$$renderer.push(`<p class="notice section-space">${escape_html(warning)}</p>`);
					}
					$$renderer.push(`<!--]--> <div class="inline-actions section-space">`);
					Button($$renderer, {
						class: "av-btn",
						onclick: () => carry("/prediction"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Gunakan untuk Prediksi Baru`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!---->`);
					Button($$renderer, {
						class: "av-btn",
						variant: "outline",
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
						onclick: () => carry("/simulation"),
						children: ($$renderer) => {
							$$renderer.push(`<!---->Simulasikan`);
						},
						$$slots: { default: true }
					});
					$$renderer.push(`<!----></div> <p class="small muted section-space">Prediksi ulang membuat hasil baru dan tidak menimpa snapshot ini.</p></section> <section class="panel panel-padding"><h2 class="mb-6">Snapshot spesifikasi</h2> `);
					Specifications($$renderer, { vehicle: row.input_data });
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