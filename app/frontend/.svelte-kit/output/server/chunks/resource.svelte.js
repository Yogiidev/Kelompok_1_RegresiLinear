import "./server.js";
import { o as errorText } from "./app.svelte.js";
// src/lib/state/resource.svelte.ts
function resource() {
	let data = void 0;
	let error = "";
	let loading = false;
	let controller;
	return {
		get data() {
			return data;
		},
		get error() {
			return error;
		},
		get loading() {
			return loading;
		},
		abort() {
			controller?.abort();
		},
		async load(loader) {
			controller?.abort();
			const own = new AbortController();
			controller = own;
			loading = true;
			error = "";
			try {
				const next = await loader(own.signal);
				if (!own.signal.aborted) data = next;
			} catch (e) {
				if (!own.signal.aborted) error = errorText(e);
			} finally {
				if (!own.signal.aborted) loading = false;
			}
		}
	};
}
export { resource as t };

//# sourceMappingURL=resource.svelte.js.map