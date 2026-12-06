import { s as ensure_array_like, zt as escape_html } from "./server.js";
import { t as appState } from "./app.svelte.js";
import { a as number, i as money, r as labels } from "./format.js";
// src/lib/components/vehicle/Specifications.svelte
function Specifications($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { vehicle } = $$props;
		function display(key, v) {
			const f = appState.metadata?.features.find((f) => f.name === key);
			if (v === null || v === void 0) return "-";
			if (key === "price" || key === "offered_price" || key === "monthly_instalment") return money(Number(v));
			if (f?.options.length && f.data_type === "integer") return v === 1 ? "Ada" : "Tidak ada";
			if (key === "mileage") return `${number(Number(v))} km`;
			return String(v);
		}
		$$renderer.push(`<dl class="spec-list"><!--[-->`);
		const each_array = ensure_array_like(Object.entries(vehicle).filter(([key]) => !["source_record_hash", "vehicle_group"].includes(key)));
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let [key, value] = each_array[$$index];
			$$renderer.push(`<div><dt>${escape_html(labels[key] ?? key.replaceAll("_", " "))}</dt> <dd>${escape_html(display(key, value))}</dd></div>`);
		}
		$$renderer.push(`<!--]--></dl>`);
	});
}
export { Specifications as t };

//# sourceMappingURL=Specifications.js.map