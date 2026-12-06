<script lang="ts">
  import { Tabs as TabsPrimitive } from 'bits-ui';
  import { cn } from '#lib/utils.js';

  let {
    ref = $bindable(null),
    class: className,
    ...restProps
  }: TabsPrimitive.TriggerProps = $props();
</script>

<TabsPrimitive.Trigger
  bind:ref
  data-slot="tabs-trigger"
  class={cn(
    "gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium [&_svg:not([class*='size-'])]:size-4 relative inline-flex flex-none items-center justify-center whitespace-nowrap text-ink-2 transition-[background-color,color,box-shadow,transform] duration-150 hover:bg-surface/70 hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-55 data-active:bg-primary data-active:text-primary-foreground data-active:shadow-[var(--shadow-btn)] [&_svg]:pointer-events-none [&_svg]:shrink-0",
    className,
  )}
  {...restProps}
/>
