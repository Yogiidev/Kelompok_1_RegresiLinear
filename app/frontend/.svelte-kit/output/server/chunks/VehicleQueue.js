import { At as attr, d as spread_props, i as bind_props, s as ensure_array_like, t as attr_class, zt as escape_html } from "./server.js";
import { t as Plus } from "./plus.js";
import { s as Icon, t as appState } from "./app.svelte.js";
import { i as Trash, r as Input, t as VehicleForm } from "./VehicleForm.js";
import { t as Button } from "./button.js";
// node_modules/@lucide/svelte/dist/icons/copy.svelte
var __iconData = {
	"name": "copy",
	"size": 24,
	"node": [["rect", {
		"width": "14",
		"height": "14",
		"x": "8",
		"y": "8",
		"rx": "2",
		"ry": "2"
	}], ["path", { "d": "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]]
};
__iconData.node;
function Copy($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/vehicle/VehicleQueue.svelte
function VehicleQueue($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { cars = [], active = 0, errors = {}, limit, disabled = false } = $$props;
		function add(copy = false) {
			if (cars.length >= limit) return;
			cars = [...cars, {
				name: `Kendaraan ${cars.length + 1}`,
				vehicle: copy ? { ...cars[active].vehicle } : {}
			}];
			active = cars.length - 1;
		}
		function remove() {
			if (cars.length === 1) return;
			cars = cars.filter((_, i) => i !== active);
			active = Math.min(active, cars.length - 1);
		}
		let $$settled = true;
		let $$inner_renderer;
		function $$render_inner($$renderer) {
			$$renderer.push(`<div class="panel-tabs" aria-label="Pilih kendaraan"><!--[-->`);
			const each_array = ensure_array_like(cars);
			for (let i = 0, $$length = each_array.length; i < $$length; i++) {
				let car = each_array[i];
				$$renderer.push(`<button type="button"${attr("disabled", disabled, true)}${attr_class("", void 0, { "selected": active === i })}>${escape_html(car.name)}`);
				if (Object.keys(errors[i] ?? {}).length) $$renderer.push(`<!--[0--><span class="bad">· Periksa</span>`);
				else $$renderer.push("<!--[-1-->");
				$$renderer.push(`<!--]--></button>`);
			}
			$$renderer.push(`<!--]--></div> <div class="inline-actions" style="margin-bottom:22px">`);
			Button($$renderer, {
				class: "av-btn",
				variant: "outline",
				onclick: () => add(),
				disabled: disabled || cars.length >= limit,
				children: ($$renderer) => {
					Plus($$renderer, {});
					$$renderer.push(`<!---->Tambah`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
			Button($$renderer, {
				class: "av-btn",
				variant: "outline",
				onclick: () => add(true),
				disabled: disabled || cars.length >= limit,
				children: ($$renderer) => {
					Copy($$renderer, {});
					$$renderer.push(`<!---->Duplikat`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!---->`);
			Button($$renderer, {
				class: "av-btn",
				variant: "ghost",
				onclick: remove,
				disabled: disabled || cars.length === 1,
				children: ($$renderer) => {
					Trash($$renderer, {});
					$$renderer.push(`<!---->Hapus`);
				},
				$$slots: { default: true }
			});
			$$renderer.push(`<!----><span class="small muted">${escape_html(cars.length)}/${escape_html(limit)} kendaraan</span></div> `);
			if (cars[active]) {
				$$renderer.push(`<!--[0--><div class="field" style="margin-bottom:20px"><label for="vehicle-name">Nama pembeda kendaraan</label>`);
				Input($$renderer, {
					id: "vehicle-name",
					disabled,
					get value() {
						return cars[active].name;
					},
					set value($$value) {
						cars[active].name = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!----></div> `);
				VehicleForm($$renderer, {
					errors: errors[active],
					prefix: `queue-${active}`,
					disabled,
					get value() {
						return cars[active].vehicle;
					},
					set value($$value) {
						cars[active].vehicle = $$value;
						$$settled = false;
					}
				});
				$$renderer.push(`<!---->`);
				Button($$renderer, {
					class: "av-btn",
					variant: "outline",
					disabled,
					onclick: () => {
						if (appState.metadata) cars[active].vehicle = { ...appState.metadata.examples.request };
					},
					children: ($$renderer) => {
						$$renderer.push(`<!---->Gunakan Contoh`);
					},
					$$slots: { default: true }
				});
				$$renderer.push(`<!---->`);
			} else $$renderer.push("<!--[-1-->");
			$$renderer.push(`<!--]-->`);
		}
		do {
			$$settled = true;
			$$inner_renderer = $$renderer.copy();
			$$render_inner($$inner_renderer);
		} while (!$$settled);
		$$renderer.subsume($$inner_renderer);
		bind_props($$props, {
			cars,
			active
		});
	});
}
export { VehicleQueue as t };

//# sourceMappingURL=VehicleQueue.js.map