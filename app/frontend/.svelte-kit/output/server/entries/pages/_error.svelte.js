import "../../chunks/server.js";
import { t as page } from "../../chunks/state.js";
import { t as PageHeader } from "../../chunks/PageHeader.js";
import { t as Button } from "../../chunks/button.js";
// src/routes/+error.svelte
function _error($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		PageHeader($$renderer, {
			title: page.status === 404 ? "Halaman tidak ditemukan" : "Halaman belum dapat dibuka",
			description: "Periksa alamat atau kembali ke workspace AutoValue."
		});
		$$renderer.push(`<!---->`);
		Button($$renderer, {
			href: "/",
			class: "av-btn",
			children: ($$renderer) => {
				$$renderer.push(`<!---->Kembali ke Dashboard`);
			},
			$$slots: { default: true }
		});
		$$renderer.push(`<!---->`);
	});
}
export { _error as default };

//# sourceMappingURL=_error.svelte.js.map