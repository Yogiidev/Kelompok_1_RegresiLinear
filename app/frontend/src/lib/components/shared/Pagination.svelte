<script lang="ts">
  import { ChevronLeft, ChevronRight } from '@lucide/svelte';
  import { Button } from '#lib/components/ui/button/index.js';
  import type { Pagination } from '#lib/types.js';
  import { number } from '#lib/utils/format.js';
  let { data, onchange }: { data: Pagination; onchange: (page: number) => void } = $props();
</script>

<div class="pagination">
  <span>{number(data.total)} hasil · Halaman {data.page} dari {Math.max(1, data.total_pages)}</span>
  <div class="pagination-buttons">
    <Button
      class="av-btn"
      variant="outline"
      aria-label="Halaman sebelumnya"
      disabled={data.page <= 1}
      onclick={() => onchange(data.page - 1)}
    >
      <ChevronLeft size={15} />
    </Button><Button
      class="av-btn"
      variant="outline"
      aria-label="Halaman berikutnya"
      disabled={data.page >= data.total_pages}
      onclick={() => onchange(data.page + 1)}
    >
      <ChevronRight size={15} />
    </Button>
  </div>
</div>
