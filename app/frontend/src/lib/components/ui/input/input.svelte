<script lang="ts">
  import { cn, type WithElementRef } from '#lib/utils.js';
  import type { HTMLInputAttributes, HTMLInputTypeAttribute } from 'svelte/elements';

  type InputType = Exclude<HTMLInputTypeAttribute, 'file'>;

  type Props = WithElementRef<
    Omit<HTMLInputAttributes, 'type'> &
      ({ type: 'file'; files?: FileList | null } | { type?: InputType; files?: undefined })
  >;

  let {
    ref = $bindable(null),
    value = $bindable(),
    type,
    files = $bindable(),
    class: className,
    'data-slot': dataSlot = 'input',
    ...restProps
  }: Props = $props();
</script>

{#if type === 'file'}
  <input
    bind:this={ref}
    data-slot={dataSlot}
    class={cn(
      'border-input bg-surface text-foreground focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring aria-invalid:border-destructive disabled:bg-muted h-10 rounded-[var(--radius-control)] border px-3 py-1 text-base transition-[background-color,border-color] duration-150 file:h-6 file:text-sm file:font-medium md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55',
      className,
    )}
    type="file"
    bind:files
    bind:value
    {...restProps}
  />
{:else}
  <input
    bind:this={ref}
    data-slot={dataSlot}
    class={cn(
      'border-input bg-surface text-foreground focus-visible:outline-2 focus-visible:-outline-offset-3 focus-visible:outline-ring aria-invalid:border-destructive disabled:bg-muted h-10 rounded-[var(--radius-control)] border px-3 py-1 text-base transition-[background-color,border-color] duration-150 file:h-6 file:text-sm file:font-medium md:text-sm w-full min-w-0 outline-none file:inline-flex file:border-0 file:bg-transparent file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-55',
      className,
    )}
    {type}
    bind:value
    {...restProps}
  />
{/if}
