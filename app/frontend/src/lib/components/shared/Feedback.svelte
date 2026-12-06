<script lang="ts">
  import { Skeleton } from '#lib/components/ui/skeleton/index.js';
  import { AlertCircle, ChartNoAxesColumn } from '@lucide/svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  let {
    loading = false,
    error = '',
    empty = false,
    title = 'Belum ada data.',
    description = '',
    retry,
    children,
  }: {
    loading?: boolean;
    error?: string;
    empty?: boolean;
    title?: string;
    description?: string;
    retry?: () => void;
    children?: import('svelte').Snippet;
  } = $props();
</script>

{#if loading}<div class="skeleton-group" role="status" aria-label="Memuat data">
    <span class="small muted">Memuat data…</span><Skeleton class="skeleton-line" /><Skeleton
      class="skeleton-line"
    /><Skeleton class="skeleton-line" />
  </div>{:else if error}<div class="error-box" role="alert">
    <AlertCircle size={19} />
    <div>
      <p>{error}</p>
      {#if retry}<Button variant="outline" class="av-btn" onclick={retry}>Coba lagi</Button>{/if}
    </div>
  </div>{:else if empty}<div class="empty-state">
    <ChartNoAxesColumn />
    <h3>{title}</h3>
    {#if description}<p>{description}</p>{/if}{@render children?.()}
  </div>{:else}{@render children?.()}{/if}
