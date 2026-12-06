import { d as spread_props, i as bind_props, jt as clsx, r as attributes, zt as escape_html } from "./server.js";
import { n as cn, t as Button } from "./button.js";
import { s as Icon } from "./app.svelte.js";
// node_modules/@lucide/svelte/dist/icons/chart-no-axes-column.svelte
var __iconData$1 = {
	"name": "chart-no-axes-column",
	"size": 24,
	"node": [
		["path", { "d": "M5 21v-6" }],
		["path", { "d": "M12 21V3" }],
		["path", { "d": "M19 21V9" }]
	],
	"aliases": ["bar-chart-2"]
};
__iconData$1.node;
function Chart_no_axes_column($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/circle-exclamation-point.svelte
var __iconData = {
	"name": "circle-exclamation-point",
	"size": 24,
	"node": [
		["circle", {
			"cx": "12",
			"cy": "12",
			"r": "10"
		}],
		["line", {
			"x1": "12",
			"x2": "12",
			"y1": "8",
			"y2": "12"
		}],
		["line", {
			"x1": "12",
			"x2": "12.01",
			"y1": "16",
			"y2": "16"
		}]
	],
	"aliases": ["alert-circle", "circle-alert"]
};
__iconData.node;
function Circle_exclamation_point($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/ui/skeleton/skeleton.svelte
function Skeleton($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { ref = null, class: className, $$slots, $$events, ...restProps } = $$props;
		$$renderer.push(`<div${attributes({
			"data-slot": "skeleton",
			class: clsx(cn("bg-muted rounded-lg animate-pulse", className)),
			...restProps
		})}></div>`);
		bind_props($$props, { ref });
	});
}
// src/lib/components/shared/Feedback.svelte
function Feedback($$renderer, $$props) {
	let { loading = false, error = "", empty = false, title = "Belum ada data.", description = "", retry, children } = $$props;
	if (loading) {
		$$renderer.push(`<!--[0--><div class="skeleton-group" role="status" aria-label="Memuat data"><span class="small muted">Memuat data…</span>`);
		Skeleton($$renderer, { class: "skeleton-line" });
		$$renderer.push(`<!---->`);
		Skeleton($$renderer, { class: "skeleton-line" });
		$$renderer.push(`<!---->`);
		Skeleton($$renderer, { class: "skeleton-line" });
		$$renderer.push(`<!----></div>`);
	} else if (error) {
		$$renderer.push(`<!--[1--><div class="error-box" role="alert">`);
		Circle_exclamation_point($$renderer, { size: 19 });
		$$renderer.push(`<!----> <div><p>${escape_html(error)}</p> `);
		if (retry) {
			$$renderer.push("<!--[0-->");
			Button($$renderer, {
				variant: "outline",
				class: "av-btn",
				onclick: retry,
				children: ($$renderer) => {
					$$renderer.push(`<!---->Coba lagi`);
				},
				$$slots: { default: true }
			});
		} else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div></div>`);
	} else if (empty) {
		$$renderer.push(`<!--[2--><div class="empty-state">`);
		Chart_no_axes_column($$renderer, {});
		$$renderer.push(`<!----> <h3>${escape_html(title)}</h3> `);
		if (description) $$renderer.push(`<!--[0--><p>${escape_html(description)}</p>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]-->`);
		children?.($$renderer);
		$$renderer.push(`<!----></div>`);
	} else {
		$$renderer.push("<!--[-1-->");
		children?.($$renderer);
		$$renderer.push(`<!---->`);
	}
	$$renderer.push(`<!--]-->`);
}
// src/lib/utils/format.ts
var money = (n) => n == null ? "—" : new Intl.NumberFormat("id-ID", {
	style: "currency",
	currency: "IDR",
	maximumFractionDigits: 0
}).format(n);
var number = (n, digits = 0) => n == null ? "—" : new Intl.NumberFormat("id-ID", { maximumFractionDigits: digits }).format(n);
var compact = (n) => Math.abs(n) >= 1e9 ? `${number(n / 1e9, 1)} miliar` : Math.abs(n) >= 1e6 ? `${number(n / 1e6, 1)} juta` : number(n);
var percent = (n) => n == null ? "—" : `${number(n, 2)}%`;
var date = (v) => new Intl.DateTimeFormat("id-ID", {
	dateStyle: "medium",
	timeStyle: "short"
}).format(new Date(v));
var position = (v) => ({
	above_estimate: "Di atas estimasi",
	below_estimate: "Di bawah estimasi",
	equal_to_estimate: "Sama dengan estimasi",
	below_minimum: "Di bawah rentang historis",
	above_maximum: "Di atas rentang historis",
	within_range: "Dalam rentang historis"
})[v] ?? v;
var labels = {
	brand: "Merek",
	model: "Model & varian",
	production_year: "Tahun produksi",
	mileage: "Jarak tempuh",
	transmission: "Transmisi",
	location: "Lokasi",
	rear_camera: "Kamera belakang",
	sun_roof: "Sunroof",
	auto_retract_mirror: "Spion lipat otomatis",
	electric_parking_brake: "Rem parkir elektrik",
	map_navigator: "Navigasi peta",
	vehicle_stability_control: "Kontrol stabilitas",
	keyless_push_start: "Tombol start",
	sports_mode: "Mode sport",
	camera_360_view: "Kamera 360°",
	power_sliding_door: "Pintu geser elektrik",
	auto_cruise_control: "Cruise control",
	offered_price: "Harga penawaran",
	price: "Harga historis",
	monthly_instalment: "Cicilan bulanan",
	plate_type: "Paritas plat",
	source_record_hash: "Hash sumber",
	vehicle_group: "Kelompok kendaraan"
};
export { number as a, Feedback as c, money as i, date as n, percent as o, labels as r, position as s, compact as t };

//# sourceMappingURL=format.js.map