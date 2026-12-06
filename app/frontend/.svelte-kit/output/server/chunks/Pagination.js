import { d as spread_props, zt as escape_html } from "./server.js";
import { s as Icon } from "./app.svelte.js";
import { t as Chevron_right } from "./chevron-right.js";
import { t as Button } from "./button.js";
import { a as number } from "./format.js";
// node_modules/@lucide/svelte/dist/icons/chevron-left.svelte
var __iconData = {
	"name": "chevron-left",
	"size": 24,
	"node": [["path", { "d": "m15 18-6-6 6-6" }]]
};
__iconData.node;
function Chevron_left($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
// src/lib/components/shared/Pagination.svelte
function Pagination($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { data, onchange } = $$props;
		$$renderer.push(`<div class="pagination"><span class="num">${escape_html(number(data.total))} hasil, halaman ${escape_html(data.page)} dari ${escape_html(Math.max(1, data.total_pages))}</span> <div class="pagination-buttons">`);
		Button($$renderer, {
			class: "av-btn",
			variant: "outline",
			size: "sm",
			"aria-label": "Halaman sebelumnya",
			disabled: data.page <= 1,
			onclick: () => onchange(data.page - 1),
			children: ($$renderer) => {
				Chevron_left($$renderer, {
					size: 15,
					"aria-hidden": "true"
				});
				$$renderer.push(`<!---->Sebelumnya`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----> `);
		Button($$renderer, {
			class: "av-btn",
			variant: "outline",
			size: "sm",
			"aria-label": "Halaman berikutnya",
			disabled: data.page >= data.total_pages,
			onclick: () => onchange(data.page + 1),
			children: ($$renderer) => {
				$$renderer.push(`<!---->Berikutnya`);
				Chevron_right($$renderer, {
					size: 15,
					"aria-hidden": "true"
				});
				$$renderer.push(`<!---->`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!----></div></div>`);
	});
}
export { Pagination as t };

//# sourceMappingURL=Pagination.js.map