<script lang="ts">
  let { items }: { items: { label: string; value: string; hint?: string; small?: boolean }[] } =
    $props();
</script>

<div class="metric-strip">
  {#each items as item}<div class="metric">
      <div class="metric-label">{item.label}</div>
      <div class:range={item.small} class="metric-value">{item.value}</div>
      {#if item.hint}<div class="metric-hint">{item.hint}</div>{/if}
    </div>{/each}
</div>
