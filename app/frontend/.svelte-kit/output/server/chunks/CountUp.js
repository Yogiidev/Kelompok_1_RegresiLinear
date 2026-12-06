import { zt as escape_html } from "./server.js";
import { i as onDestroy } from "./button.js";
// src/lib/components/shared/CountUp.svelte
function CountUp($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { value, duration = 750 } = $$props;
		onDestroy(() => {});
		$$renderer.push(`<!---->${escape_html(value)}`);
	});
}
export { CountUp as t };

//# sourceMappingURL=CountUp.js.map