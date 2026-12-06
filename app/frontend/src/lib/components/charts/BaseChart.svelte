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
  onMount(() => {
    let instance: ECharts | undefined;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth > 0 && element.clientHeight > 0) {
        if (!instance) {
          instance = init(element, undefined, { renderer: 'canvas' });
          chart = instance;
        } else instance.resize();
      }
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      instance?.dispose();
      chart = undefined;
    };
  });
  $effect(() => {
    const current = options;
    const mode = appState.theme;
    if (chart)
      chart.setOption(
        {
          ...current,
          animation: !matchMedia('(prefers-reduced-motion: reduce)').matches,
          animationDuration: 180,
          textStyle: { fontFamily: 'Inter,sans-serif', fontSize: 11 },
          aria: { enabled: true, label: { description: label } },
          backgroundColor: 'transparent',
        },
        { notMerge: true },
      );
  });
</script>

<div
  bind:this={element}
  class="chart"
  style:height={`${height}px`}
  role="img"
  aria-label={label}
></div>
