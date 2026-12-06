<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    title,
    description,
    kicker,
    children,
  }: { title: string; description?: string; kicker?: string; children?: Snippet } = $props();
</script>

<div class="page-header">
  <div>
    {#if kicker}<div class="eyebrow">{kicker}</div>{/if}
    <h1>{title}</h1>
    {#if description}<p>{description}</p>{/if}
  </div>
  {#if children}<div class="inline-actions">{@render children()}</div>{/if}
</div>
