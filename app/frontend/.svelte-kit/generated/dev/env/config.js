import { variables } from "../../../../src/env.ts";
import { validate, handle_issues } from '@sveltejs/kit/internal/env';

const issues = {};

export { variables }

export const dynamic_private_env = {};

export const explicit_public_env = {};

export const rendered_env = {};

explicit_public_env.PUBLIC_API_BASE_URL = "http://localhost:5001";

handle_issues(issues);

export function set_env(env) {
	const issues = {};
	
	handle_issues(issues);
}

set_env({PUBLIC_API_BASE_URL:"http://localhost:5001"});