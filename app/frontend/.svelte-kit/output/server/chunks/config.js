import { defineEnvVars } from "@sveltejs/kit/env";
import { handle_issues } from "@sveltejs/kit/internal/env";
// src/env.ts
var variables = defineEnvVars({ PUBLIC_API_BASE_URL: {
	public: true,
	static: true,
	schema: (value) => {
		const url = new URL(value ?? "http://localhost:5001");
		if (!["http:", "https:"].includes(url.protocol)) throw new Error("PUBLIC_API_BASE_URL must use HTTP(S)");
		return url.toString().replace(/\/$/, "");
	}
} });
// .svelte-kit/generated/build/env/config.js
var issues = {};
var dynamic_private_env = {};
var explicit_public_env = {};
var rendered_env = {};
explicit_public_env.PUBLIC_API_BASE_URL = "http://localhost:5001";
handle_issues(issues);
function set_env(env) {
	handle_issues({});
}
export { variables as a, set_env as i, explicit_public_env as n, rendered_env as r, dynamic_private_env as t };

//# sourceMappingURL=config.js.map