<script lang="ts">
  import { onMount } from 'svelte';
  import { init, use, type EChartsCoreOption, type ECharts } from 'echarts/core';
  import { BarChart, ScatterChart, LineChart, HeatmapChart, CustomChart } from 'echarts/charts';
  import {
    GridComponent,
    TooltipComponent,
    LegendComponent,
    MarkLineComponent,
    VisualMapComponent,
    AriaComponent,
  } from 'echarts/components';
  import { CanvasRenderer } from 'echarts/renderers';
  import { appState } from '#lib/state/app.svelte.js';

  use([
    BarChart,
    ScatterChart,
    LineChart,
    HeatmapChart,
    CustomChart,
    GridComponent,
    TooltipComponent,
    LegendComponent,
    MarkLineComponent,
    VisualMapComponent,
    AriaComponent,
    CanvasRenderer,
  ]);

  let {
    options,
    label,
    height = 300,
  }: { options: EChartsCoreOption; label: string; height?: number } = $props();

  let element: HTMLDivElement;
  let chart = $state.raw<ECharts>();
  let visible = $state(false);

  onMount(() => {
    let instance: ECharts | undefined;
    const resizeObserver = new ResizeObserver(() => {
      if (element.clientWidth > 0 && element.clientHeight > 0) {
        if (!instance) {
          instance = init(element, undefined, { renderer: 'canvas' });
          chart = instance;
        } else instance.resize();
      }
    });
    resizeObserver.observe(element);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          visible = true;
          intersectionObserver.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    intersectionObserver.observe(element);

    return () => {
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      instance?.dispose();
      chart = undefined;
    };
  });

  $effect(() => {
    const current = options;
    const _mode = appState.theme;
    if (chart && visible) {
      const animate = !matchMedia('(prefers-reduced-motion: reduce)').matches;
      chart.setOption(
        {
          ...current,
          animation: animate,
          animationDuration: animate ? 800 : 0,
          animationDurationUpdate: animate ? 520 : 0,
          animationEasing: 'cubicOut',
          animationEasingUpdate: 'cubicOut',
          textStyle: { fontFamily: 'IBM Plex Sans, ui-sans-serif, sans-serif', fontSize: 12 },
          aria: { enabled: true, label: { description: label } },
          backgroundColor: 'transparent',
        },
        { notMerge: true },
      );
    }
  });
</script>

<div
  bind:this={element}
  class="chart"
  style:height={`${height}px`}
  role="img"
  aria-label={label}
></div>
