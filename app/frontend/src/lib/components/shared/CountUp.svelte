<script lang="ts">
  import { onDestroy } from 'svelte';

  let { value, duration = 750 }: { value: string; duration?: number } = $props();
  let display = $state('');
  let frame: number | undefined;

  function formatPart(num: number, decimals: number) {
    return new Intl.NumberFormat('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(num);
  }

  $effect(() => {
    const targetText = value;
    if (frame !== undefined) cancelAnimationFrame(frame);

    if (
      typeof window === 'undefined' ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      display = targetText;
      return;
    }

    const pattern = /\d+(?:\.\d{3})*(?:,\d+)?/g;
    const matches = [...targetText.matchAll(pattern)];
    if (!matches.length) {
      display = targetText;
      return;
    }

    const targets = matches.map((m) => {
      const raw = m[0];
      const commaIdx = raw.indexOf(',');
      const decimals = commaIdx === -1 ? 0 : raw.length - commaIdx - 1;
      const numeric = Number(raw.replaceAll('.', '').replace(',', '.'));
      return { index: m.index ?? 0, length: raw.length, numeric, decimals };
    });

    const start = performance.now();
    display = targetText.replace(pattern, (raw) => {
      const commaIdx = raw.indexOf(',');
      const decimals = commaIdx === -1 ? 0 : raw.length - commaIdx - 1;
      return formatPart(0, decimals);
    });

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);

      let out = '';
      let cursor = 0;
      for (const item of targets) {
        out += targetText.slice(cursor, item.index);
        const current = t >= 1 ? item.numeric : item.numeric * eased;
        const rounded =
          item.decimals > 0
            ? Number(current.toFixed(item.decimals))
            : Math.round(current);
        out += formatPart(rounded, item.decimals);
        cursor = item.index + item.length;
      }
      out += targetText.slice(cursor);
      display = out;

      if (t < 1) frame = requestAnimationFrame(tick);
      else frame = undefined;
    };

    frame = requestAnimationFrame(tick);
  });

  onDestroy(() => {
    if (frame !== undefined) cancelAnimationFrame(frame);
  });
</script>

{display || value}
