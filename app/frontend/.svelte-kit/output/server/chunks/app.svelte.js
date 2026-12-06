import "./config.js";
import { Pt as fallback, Rt as to_array, a as derived, o as element, p as getContext, r as attributes, s as ensure_array_like } from "./server.js";
import "./button.js";
// node_modules/@lucide/svelte/dist/utils/defaultAttributes.js
/**
* @file
* @license @lucide/svelte v1.88.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var defaultAttributes = {
	xmlns: "http://www.w3.org/2000/svg",
	width: 24,
	height: 24,
	viewBox: "0 0 24 24",
	fill: "none",
	stroke: "currentColor",
	"stroke-width": 2,
	"stroke-linecap": "round",
	"stroke-linejoin": "round"
};
// node_modules/@lucide/svelte/dist/utils/mergeClasses.js
/**
* @file
* @license @lucide/svelte v1.88.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
/**
* Merges classes into a single string
*
* @param {array} classes
* @returns {string} A string of classes
*/
var mergeClasses = (...classes) => {
	const tokens = /* @__PURE__ */ new Set();
	for (const cls of classes) {
		if (typeof cls !== "string") continue;
		for (const token of cls.split(/\s+/)) if (token) tokens.add(token);
	}
	return [...tokens].join(" ");
};
// node_modules/@lucide/svelte/dist/utils/buildLucideIconNode.js
/**
* @file
* @license @lucide/svelte v1.88.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
function isDefined(value) {
	return value !== null && value !== void 0;
}
/**
* Creates a Lucide icon node (an svgson-like format) from a Lucide icon object.
*
* @param icon The icon to build.
* @param params Additional build parameters.
*/
function buildLucideIconNode(icon, params = {}) {
	const attributeNames = params.attributeNames ?? {};
	const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
	const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
	const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
	const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
	const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
	const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
	const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
	let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
	if (params.absoluteStrokeWidth) {
		const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
		if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
	}
	return [
		"svg",
		{
			...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
				attrs[getAttributeName(attrName)] = value;
				return attrs;
			}, {}),
			..."color" in params && params.color && { [getAttributeName("stroke")]: params.color },
			..."size" in params && isDefined(params.size) && {
				[getAttributeName("width")]: params.size,
				[getAttributeName("height")]: params.size
			},
			..."width" in params && isDefined(params.width) && { [getAttributeName("width")]: params.width },
			..."height" in params && isDefined(params.height) && { [getAttributeName("height")]: params.height },
			[getAttributeName("stroke-width")]: calculatedStrokeWidth,
			...className && { [getAttributeName("class")]: className },
			[getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
			...params.hasA11yProp === false ? { [getAttributeName("aria-hidden")]: "true" } : {},
			..."attributes" in params && params.attributes
		},
		icon.node.map((child) => {
			const [name, attrs, children] = child;
			const nextAttrs = params.nonScalingStroke ? {
				[getAttributeName("vector-effect")]: "non-scaling-stroke",
				...attrs
			} : attrs;
			return children ? [
				name,
				nextAttrs,
				children
			] : [name, nextAttrs];
		})
	];
}
// node_modules/@lucide/svelte/dist/utils/hasA11yProp.js
/**
* @file
* @license @lucide/svelte v1.88.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
/**
* Check if a component has an accessibility prop
*
* @param {object} [props]
* @returns {boolean} Whether the component has an accessibility prop
*/
var hasA11yProp = (props) => {
	if (props == null || typeof props !== "object") return false;
	for (const prop in props) if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) return true;
	return false;
};
// node_modules/@lucide/svelte/dist/context.js
/**
* @file
* @license @lucide/svelte v1.88.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var LucideContext = Symbol("lucide-context");
var getLucideContext = () => getContext(LucideContext);
// node_modules/@lucide/svelte/dist/Icon.svelte
function Icon($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		const globalProps = getLucideContext() ?? {};
		const { color = globalProps.color ?? "currentColor", size = globalProps.size ?? 24, width = size, height = size, strokeWidth = globalProps.strokeWidth ?? 2, absoluteStrokeWidth = globalProps.absoluteStrokeWidth ?? false, nonScalingStroke = globalProps.nonScalingStroke ?? false, iconNode = [], icon = {
			node: iconNode,
			aliases: [],
			size: 24
		}, class: propsClass, children, $$slots, $$events, ...props } = $$props;
		const hasAccessibleProp = derived(() => hasA11yProp(props));
		const $$d = derived(() => buildLucideIconNode(icon, {
			color,
			width,
			height,
			strokeWidth,
			absoluteStrokeWidth,
			nonScalingStroke,
			className: mergeClasses("lucide-icon", globalProps.class),
			hasA11yProp: hasAccessibleProp(),
			attributes: props
		})), $$derived_array = derived(() => to_array($$d(), 3)), svgAttributes = derived(() => $$derived_array()[1]), builtIconNode = derived(() => fallback($$derived_array()[2], () => [], true));
		const iconAttributes = derived(() => ({
			...svgAttributes(),
			class: [...svgAttributes().class.split(" "), propsClass]
		}));
		$$renderer.push(`<svg${attributes({ ...iconAttributes() }, void 0, void 0, void 0, 3)}><!--[-->`);
		const each_array = ensure_array_like(builtIconNode());
		for (let $$index = 0, $$length = each_array.length; $$index < $$length; $$index++) {
			let [tag, attrs] = each_array[$$index];
			element($$renderer, tag, () => {
				$$renderer.push(`${attributes({ ...attrs }, void 0, void 0, void 0, 3)}`);
			});
		}
		$$renderer.push(`<!--]-->`);
		children?.($$renderer);
		$$renderer.push(`<!----></svg>`);
	});
}
// src/lib/api/client.ts
var API_BASE = "http://localhost:5001".replace(/\/$/, "");
var isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var ApiError = class extends Error {
	status;
	details;
	constructor(message, status = 0, details = []) {
		super(message);
		this.status = status;
		this.details = details;
		this.name = "ApiError";
	}
	fields(index) {
		const result = {};
		for (const item of this.details) if (isRecord(item) && Array.isArray(item.location)) {
			const loc = item.location;
			if (index !== void 0 && loc.includes("cars") && loc[loc.indexOf("cars") + 1] !== index) continue;
			const key = String(loc[loc.length - 1]);
			const kind = String(item.type ?? "");
			result[key] = kind.includes("missing") ? "Lengkapi field ini." : kind.includes("int") ? "Gunakan angka bulat." : kind.includes("greater") || kind.includes("less") ? "Nilai berada di luar batas yang diizinkan." : String(item.message ?? "Periksa nilai input.");
		}
		return result;
	}
};
var errorText = (e) => e instanceof ApiError ? e.message : "Permintaan belum berhasil. Silakan coba lagi.";
function validData(path, data) {
	const route = path.replace(/\/cars\/[^/]+$/, "/cars/{id}").replace(/\/predictions\/history\/[^/]+$/, "/predictions/history/{id}");
	if ([
		"/cars",
		"/predictions/history",
		"/dataset/dictionary",
		"/predict/batch"
	].includes(route)) return Array.isArray(data) && data.every(isRecord);
	if (!isRecord(data)) return false;
	const spec = {
		"/predict": {
			numbers: ["predicted_price"],
			objects: ["model"],
			arrays: ["warnings"]
		},
		"/predict/benchmark": {
			objects: [
				"prediction",
				"historical",
				"visualization",
				"criteria"
			],
			arrays: ["cars", "warnings"]
		},
		"/compare": {
			arrays: ["cars"],
			objects: ["visualization"],
			numbers: ["highest_estimate_index", "lowest_estimate_index"]
		},
		"/simulate": {
			objects: ["baseline", "visualization"],
			arrays: ["scenarios"]
		},
		"/cars/{id}": {
			numbers: [
				"id",
				"price",
				"mileage"
			],
			strings: ["brand", "model"],
			objects: ["source_data"]
		},
		"/predictions/history/{id}": {
			numbers: ["id", "predicted_price"],
			objects: ["input_data", "result_metadata"],
			strings: ["created_at"]
		},
		"/analytics/summary": {
			numbers: [
				"total_cars",
				"brands",
				"models"
			],
			arrays: ["most_listed_brands", "notes"]
		},
		"/analytics/distributions": {
			arrays: ["groups"],
			objects: ["pagination", "price_distribution"]
		},
		"/analytics/relationships": { objects: ["scatter", "correlations"] },
		"/dataset": {
			numbers: [
				"raw_rows",
				"raw_columns",
				"clean_rows"
			],
			arrays: ["features"],
			objects: [
				"missing_before",
				"missing_after",
				"cleaning",
				"outliers_iqr"
			]
		},
		"/model": {
			numbers: [
				"feature_count",
				"training_rows",
				"testing_rows"
			],
			strings: ["algorithm", "version"],
			arrays: [
				"features",
				"feature_selection",
				"limitations"
			]
		},
		"/model/evaluation": {
			objects: [
				"train",
				"test",
				"baseline",
				"visualization",
				"deployment_support",
				"cross_validation"
			],
			arrays: ["interpretation"]
		},
		"/model/coefficients": {
			numbers: ["intercept"],
			arrays: ["coefficients"],
			objects: ["feature_scales"]
		},
		"/metadata": {
			arrays: ["features", "optional_fields"],
			objects: [
				"groups",
				"limits",
				"brand_models",
				"examples"
			]
		},
		"/health": { objects: ["components"] }
	}[route];
	if (!spec) return false;
	return (spec.numbers ?? []).every((k) => typeof data[k] === "number" && Number.isFinite(data[k])) && (spec.arrays ?? []).every((k) => Array.isArray(data[k])) && (spec.objects ?? []).every((k) => isRecord(data[k])) && (spec.strings ?? []).every((k) => typeof data[k] === "string");
}
async function request(method, path, body, query = {}, signal) {
	const params = new URLSearchParams();
	for (const [k, v] of Object.entries(query)) if (v !== void 0 && v !== null && v !== "") params.set(k, String(v));
	const url = `${API_BASE}${path}${params.size ? "?" + params : ""}`;
	let response;
	try {
		response = await fetch(url, {
			method,
			headers: body === void 0 ? void 0 : { "Content-Type": "application/json" },
			body: body === void 0 ? void 0 : JSON.stringify(body),
			signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(25e3)]) : AbortSignal.timeout(25e3)
		});
	} catch (e) {
		if (signal?.aborted) throw e;
		throw new ApiError("Layanan tidak dapat dihubungi. Periksa backend dan koneksi Anda.");
	}
	let value;
	try {
		value = await response.json();
	} catch {
		throw new ApiError("Format respons layanan tidak dapat dibaca.", response.status);
	}
	if (!response.ok) {
		const err = isRecord(value) ? value.error : void 0;
		throw new ApiError(isRecord(value) && typeof value.message === "string" ? value.message : "Layanan belum dapat memproses permintaan.", response.status, isRecord(err) && Array.isArray(err.details) ? err.details : []);
	}
	if (!isRecord(value) || value.status !== "sukses" || !validData(path, value.data) || ("/cars" === path || "/predictions/history" === path) && !isRecord(value.pagination)) throw new ApiError("Respons layanan tidak sesuai kontrak AutoValue.", response.status);
	return value;
}
var api = {
	prediction: {
		single: (car) => request("POST", "/predict", car),
		batch: (cars) => request("POST", "/predict/batch", { cars })
	},
	benchmark: { run: (car, signal) => request("POST", "/predict/benchmark", {
		car,
		limit: 10,
		bins: 10
	}, {}, signal) },
	comparison: { run: (cars) => request("POST", "/compare", { cars }) },
	simulation: { run: (baseline, scenarios) => request("POST", "/simulate", {
		baseline,
		scenarios
	}) },
	cars: {
		list: (q, signal) => request("GET", "/cars", void 0, q, signal),
		detail: (id, signal) => request("GET", `/cars/${encodeURIComponent(id)}`, void 0, {}, signal)
	},
	analytics: {
		summary: (q = {}, signal) => request("GET", "/analytics/summary", void 0, q, signal),
		distributions: (q = {}, signal) => request("GET", "/analytics/distributions", void 0, q, signal),
		relationships: (q = {}, signal) => request("GET", "/analytics/relationships", void 0, q, signal)
	},
	history: {
		list: (q, signal) => request("GET", "/predictions/history", void 0, q, signal),
		detail: (id, signal) => request("GET", `/predictions/history/${encodeURIComponent(id)}`, void 0, {}, signal)
	},
	dataset: {
		info: (signal) => request("GET", "/dataset", void 0, {}, signal),
		dictionary: (signal) => request("GET", "/dataset/dictionary", void 0, {}, signal)
	},
	model: {
		info: (versions = false, signal) => request("GET", "/model", void 0, { include_versions: versions }, signal),
		evaluation: (signal) => request("GET", "/model/evaluation", void 0, {}, signal),
		coefficients: (signal) => request("GET", "/model/coefficients", void 0, {}, signal)
	},
	system: {
		metadata: (signal) => request("GET", "/metadata", void 0, {}, signal),
		health: (signal) => request("GET", "/health", void 0, {}, signal)
	}
};
// src/lib/state/app.svelte.ts
var appState = {
	metadata: null,
	metadataError: "",
	metadataLoading: false,
	health: null,
	checks: null,
	healthError: "",
	healthLoading: false,
	theme: "light",
	collapsed: false,
	draft: null
};
var metadataPromise;
function loadMetadata() {
	if (appState.metadata) return Promise.resolve();
	if (metadataPromise) return metadataPromise;
	appState.metadataLoading = true;
	appState.metadataError = "";
	metadataPromise = api.system.metadata().then((r) => {
		appState.metadata = r.data;
	}).catch((e) => {
		appState.metadataError = errorText(e);
	}).finally(() => {
		appState.metadataLoading = false;
		metadataPromise = void 0;
	});
	return metadataPromise;
}
async function loadHealth() {
	appState.healthLoading = true;
	try {
		const r = await api.system.health();
		appState.health = r.data;
		appState.checks = r.data.components;
		appState.healthError = "";
	} catch (e) {
		appState.health = null;
		appState.healthError = errorText(e);
		const first = e instanceof ApiError ? e.details[0] : void 0;
		appState.checks = isRecord(first) && typeof first.api === "boolean" && typeof first.model === "boolean" && typeof first.database === "boolean" ? {
			api: first.api,
			model: first.model,
			database: first.database
		} : null;
	} finally {
		appState.healthLoading = false;
	}
}
export { api as a, API_BASE as i, loadHealth as n, errorText as o, loadMetadata as r, Icon as s, appState as t };

//# sourceMappingURL=app.svelte.js.map