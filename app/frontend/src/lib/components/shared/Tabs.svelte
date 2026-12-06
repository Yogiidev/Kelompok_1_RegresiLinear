<script lang="ts">
  import * as Tabs from '#lib/components/ui/tabs/index.js';
  import type { Snippet } from 'svelte';
  let {
    value = $bindable(''),
    items,
    children,
  }: { value: string; items: { value: string; label: string }[]; children?: Snippet } = $props();
</script>

<Tabs.Root bind:value class="av-tabs">
  <Tabs.List>
    {#each items as item}<Tabs.Trigger value={item.value}>{item.label}</Tabs.Trigger>{/each}
  </Tabs.List><Tabs.Content {value}>{@render children?.()}</Tabs.Content>
</Tabs.Root>
