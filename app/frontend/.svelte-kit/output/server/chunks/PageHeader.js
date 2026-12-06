import { zt as escape_html } from "./server.js";
// src/lib/components/shared/PageHeader.svelte
function PageHeader($$renderer, $$props) {
	let { title, description, kicker, children } = $$props;
	$$renderer.push(`<div class="page-header"><div>`);
	if (kicker) $$renderer.push(`<!--[0--><div class="eyebrow">${escape_html(kicker)}</div>`);
	else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--> <h1>${escape_html(title)}</h1> `);
	if (description) $$renderer.push(`<!--[0--><p>${escape_html(description)}</p>`);
	else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--></div> `);
	if (children) {
		$$renderer.push(`<!--[0--><div class="inline-actions">`);
		children($$renderer);
		$$renderer.push(`<!----></div>`);
	} else $$renderer.push("<!--[-1-->");
	$$renderer.push(`<!--]--></div>`);
}
export { PageHeader as t };

//# sourceMappingURL=PageHeader.js.map