import { _ as lifecycle_function_unavailable, g as ssr_context, i as bind_props, jt as clsx$1, r as attributes } from "./server.js";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { tv } from "tailwind-variants";
// node_modules/svelte/src/index-server.js
/** @import { SSRContext } from '#server' */
/** @import { Renderer } from './internal/server/renderer.js' */
/** @param {() => void} fn */
function onDestroy(fn) {
	/** @type {Renderer} */ ssr_context.r.on_destroy(fn);
}
function mount() {
	lifecycle_function_unavailable("mount");
}
function unmount() {
	lifecycle_function_unavailable("unmount");
}
async function tick() {}
// src/lib/utils.ts
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
// src/lib/components/ui/button/button.svelte
var buttonVariants = tv({
	base: "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-destructive rounded-[var(--radius-control)] border border-transparent bg-clip-padding text-sm font-medium active:not-aria-[haspopup]:scale-[0.98] [&_svg:not([class*='size-'])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-150 ease-out outline-none select-none disabled:pointer-events-none disabled:opacity-55 disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:shrink-0",
	variants: {
		variant: {
			default: "bg-primary text-primary-foreground border border-primary shadow-[var(--shadow-btn)] hover:bg-[var(--primary-hover)] hover:border-[var(--primary-hover)] hover:-translate-y-0.5",
			outline: "border-[1.5px] border-primary/70 bg-surface text-primary hover:bg-accent hover:border-primary hover:-translate-y-0.5 aria-expanded:bg-accent",
			secondary: "border border-rule bg-secondary text-secondary-foreground hover:bg-[var(--color-paper-3)] hover:-translate-y-0.5 aria-expanded:bg-secondary",
			ghost: "border border-transparent text-primary hover:bg-accent hover:text-primary aria-expanded:bg-accent",
			destructive: "border-[1.5px] border-destructive/75 bg-surface text-destructive hover:bg-destructive/10 hover:border-destructive focus-visible:outline-destructive",
			link: "text-primary underline decoration-primary/40 underline-offset-4 hover:decoration-primary"
		},
		size: {
			default: "h-10 gap-2 px-4 has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5",
			xs: "h-7 gap-1 rounded-lg px-2.5 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3",
			sm: "h-8.5 gap-1.5 rounded-lg px-3 text-xs has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-3.5",
			lg: "h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
			icon: "size-10",
			"icon-xs": "size-7 rounded-lg [&_svg:not([class*='size-'])]:size-3",
			"icon-sm": "size-8.5 rounded-lg",
			"icon-lg": "size-11"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
function Button($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
		let { class: className, variant = "default", size = "default", ref = null, href = void 0, type = "button", disabled, children, $$slots, $$events, ...restProps } = $$props;
		if (href) {
			$$renderer.push(`<!--[0--><a${attributes({
				"data-slot": "button",
				class: clsx$1(cn(buttonVariants({
					variant,
					size
				}), className)),
				href: disabled ? void 0 : href,
				"aria-disabled": disabled,
				role: disabled ? "link" : void 0,
				tabindex: disabled ? -1 : void 0,
				...restProps
			})}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></a>`);
		} else {
			$$renderer.push(`<!--[-1--><button${attributes({
				"data-slot": "button",
				class: clsx$1(cn(buttonVariants({
					variant,
					size
				}), className)),
				type,
				disabled,
				...restProps
			})}>`);
			children?.($$renderer);
			$$renderer.push(`<!----></button>`);
		}
		$$renderer.push(`<!--]-->`);
		bind_props($$props, { ref });
	});
}
export { tick as a, onDestroy as i, cn as n, unmount as o, mount as r, Button as t };

//# sourceMappingURL=button.js.map