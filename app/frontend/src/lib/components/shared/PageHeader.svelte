<script lang="ts">
  import type { Snippet } from 'svelte';
  let {
    title,
    description,
    kicker,
    children,
  }: { title: string; description?: string; kicker?: string; children?: Snippet } = $props();
</script>

<header class="page-header">
  <div class="page-header-copy">
    <h1>{title}</h1>
    {#if description}<p class="page-lead">{description}</p>{/if}
    {#if kicker}<p class="page-kicker">{kicker}</p>{/if}
  </div>
  {#if children}<div class="inline-actions">{@render children()}</div>{/if}
</header>
