import { s as ensure_array_like, t as attr_class, zt as escape_html } from "./server.js";
import { t as CountUp } from "./CountUp.js";
// src/lib/components/shared/Metrics.svelte
function Metrics($$renderer, $$props) {
	let { items } = $$props;
	$$renderer.push(`<div class="metric-strip"><!--[-->`);
	const each_array = ensure_array_like(items);
	for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
		let item = each_array[$$index];
		$$renderer.push(`<div class="metric"><div class="metric-label">${escape_html(item.label)}</div> <div${attr_class("metric-value", void 0, { "range": item.small })}>`);
		CountUp($$renderer, { value: item.value });
		$$renderer.push(`<!----></div> `);
		if (item.hint) $$renderer.push(`<!--[0--><div class="metric-hint">${escape_html(item.hint)}</div>`);
		else $$renderer.push("<!--[-1-->");
		$$renderer.push(`<!--]--></div>`);
	}
	$$renderer.push(`<!--]--></div>`);
}
export { Metrics as t };

//# sourceMappingURL=Metrics.js.map