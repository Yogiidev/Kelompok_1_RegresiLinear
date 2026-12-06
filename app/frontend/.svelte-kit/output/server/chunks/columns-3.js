import { d as spread_props } from "./server.js";
import { s as Icon } from "./app.svelte.js";
// node_modules/@lucide/svelte/dist/icons/calculator.svelte
var __iconData$1 = {
	"name": "calculator",
	"size": 24,
	"node": [
		["rect", {
			"width": "16",
			"height": "20",
			"x": "4",
			"y": "2",
			"rx": "2"
		}],
		["line", {
			"x1": "8",
			"x2": "16",
			"y1": "6",
			"y2": "6"
		}],
		["line", {
			"x1": "16",
			"x2": "16",
			"y1": "14",
			"y2": "18"
		}],
		["path", { "d": "M16 10h.01" }],
		["path", { "d": "M12 10h.01" }],
		["path", { "d": "M8 10h.01" }],
		["path", { "d": "M12 14h.01" }],
		["path", { "d": "M8 14h.01" }],
		["path", { "d": "M12 18h.01" }],
		["path", { "d": "M8 18h.01" }]
	]
};
__iconData$1.node;
function Calculator($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData$1 }]));
}
// node_modules/@lucide/svelte/dist/icons/columns-3.svelte
var __iconData = {
	"name": "columns-3",
	"size": 24,
	"node": [
		["rect", {
			"width": "18",
			"height": "18",
			"x": "3",
			"y": "3",
			"rx": "2"
		}],
		["path", { "d": "M9 3v18" }],
		["path", { "d": "M15 3v18" }]
	],
	"aliases": ["panels-left-right"]
};
__iconData.node;
function Columns_3($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Calculator as n, Columns_3 as t };

//# sourceMappingURL=columns-3.js.map