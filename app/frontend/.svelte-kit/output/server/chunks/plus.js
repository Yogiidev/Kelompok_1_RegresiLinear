import { d as spread_props } from "./server.js";
import { s as Icon } from "./app.svelte.js";
// node_modules/@lucide/svelte/dist/icons/plus.svelte
var __iconData = {
	"name": "plus",
	"size": 24,
	"node": [["path", { "d": "M5 12h14" }], ["path", { "d": "M12 5v14" }]]
};
__iconData.node;
function Plus($$renderer, $$props) {
	let { $$slots, $$events, ...props } = $$props;
	Icon($$renderer, spread_props([props, { icon: __iconData }]));
}
export { Plus as t };

//# sourceMappingURL=plus.js.map