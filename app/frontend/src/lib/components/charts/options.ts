import type { EChartsOption } from 'echarts';
import type {
  Histogram,
  Group,
  Point,
  Observation,
  Coefficients,
  Relationships,
} from '#lib/types.js';
import { appState } from '#lib/state/app.svelte.js';
import { compact, number, labels } from '#lib/utils/format.js';
export function palette() {
  const mode = appState.theme;
  const s = getComputedStyle(document.documentElement);
  return {
    accent: s.getPropertyValue('--primary').trim(),
    neutral: s.getPropertyValue('--chart-neutral').trim(),
    ink: s.getPropertyValue('--chart-ink').trim(),
    text: s.getPropertyValue('--text-secondary').trim(),
    border: s.getPropertyValue('--border').trim(),
    surface: s.getPropertyValue('--surface').trim(),
    warning: s.getPropertyValue('--warning').trim(),
  };
}
function base(): EChartsOption {
  const c = palette();
  return {
    color: [c.accent, c.neutral, c.ink],
    grid: { left: 20, right: 25, top: 35, bottom: 25, containLabel: true },
    tooltip: {
      trigger: 'item',
      valueFormatter: (value) =>
        typeof value === 'number' ? number(value, 2) : String(value ?? ''),
      renderMode: 'richText',
      backgroundColor: c.surface,
      textStyle: { color: c.text, fontSize: 12 },
      borderColor: c.border,
    },
    xAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { hideOverlap: true, color: c.text },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    yAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { hideOverlap: true, color: c.text },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
  };
}
export function histogram(
  data: Histogram,
  markers: { label: string; price: number }[] = [],
  axisName = 'Harga (Rp)',
  nonnegative = true,
): EChartsOption {
  const c = palette();
  const bins = data.bins;
  const min = Math.min(...bins.map((b) => b.lower), ...markers.map((m) => m.price));
  const max = Math.max(...bins.map((b) => b.upper), ...markers.map((m) => m.price));
  const span = Math.max(max - min, max * 0.02, 1);
  return {
    ...base(),
    grid: { left: 20, right: 22, top: 46, bottom: 30, containLabel: true },
    xAxis: {
      type: 'value',
      splitNumber: 3,
      name: axisName,
      nameLocation: 'middle',
      nameGap: 27,
      min: nonnegative ? Math.max(0, min - span * 0.07) : min - span * 0.07,
      max: max + span * 0.07,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      name: 'Jumlah kendaraan',
      minInterval: 1,
      axisLabel: { hideOverlap: true, color: c.text },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    series: [
      {
        type: 'custom',
        name: 'Listing historis',
        data: bins.map((b) => [b.lower, b.upper, b.count]),
        encode: { x: [0, 1], y: 2, tooltip: [0, 1, 2] },
        dimensions: ['Batas bawah', 'Batas atas', 'Jumlah'],
        renderItem: (_p, api) => {
          const a = api.coord([Number(api.value(0)), 0]);
          const b = api.coord([Number(api.value(1)), Number(api.value(2))]);
          return {
            type: 'rect',
            shape: {
              x: a[0] + 1,
              y: b[1],
              width: Math.max(3, b[0] - a[0] - 2),
              height: a[1] - b[1],
            },
            style: { fill: c.neutral },
          };
        },
      },
      {
        type: 'line',
        data: [],
        markLine: {
          silent: true,
          symbol: 'none',
          label: { fontSize: 10, color: c.text, position: 'insideEndTop', formatter: '{b}' },
          data: markers.map((m, i) => ({
            name: m.label,
            xAxis: m.price,
            lineStyle: {
              color: i === 0 ? c.accent : c.ink,
              type: i === 0 ? 'solid' : 'dashed',
              width: i === 0 ? 2 : 1,
            },
          })),
        },
      },
    ],
  };
}
export function bars(
  groups: Group[],
  metric: 'average_price' | 'count' = 'average_price',
): EChartsOption {
  const c = palette();
  const rows = [...groups].sort((a, b) => a[metric] - b[metric]).slice(-10);
  return {
    ...base(),
    xAxis: {
      type: 'value',
      splitNumber: 3,
      axisLabel: {
        hideOverlap: true,
        color: c.text,
        formatter: (v: number) => (metric === 'count' ? number(v) : compact(v)),
      },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: rows.map((r) => String(r.category)),
      axisLabel: { hideOverlap: true, color: c.text, width: 95, overflow: 'truncate' },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        name: metric === 'count' ? 'Jumlah kendaraan' : 'Rata-rata harga (Rp)',
        data: rows.map((r) => r[metric]),
        barMaxWidth: 22,
        itemStyle: { color: c.accent, borderRadius: [0, 3, 3, 0] },
      },
    ],
  };
}
export function scatter(points: Point[], x = 'mileage'): EChartsOption {
  const c = palette();
  return {
    ...base(),
    xAxis: {
      type: 'value',
      splitNumber: 4,
      name: x === 'mileage' ? 'Jarak tempuh (km)' : 'Tahun produksi',
      nameLocation: 'middle',
      nameGap: 28,
      scale: true,
      axisLabel: {
        hideOverlap: true,
        color: c.text,
        formatter: (v: number) => (x === 'production_year' ? String(v) : number(v)),
      },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    yAxis: {
      type: 'value',
      name: 'Harga (Rp)',
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    series: [
      {
        type: 'scatter',
        name: 'Listing historis',
        data: points.map((p) => [x === 'mileage' ? p.mileage : p.production_year, p.price]),
        symbolSize: 6,
        itemStyle: { color: c.accent, opacity: 0.65 },
      },
    ],
  };
}
export function grouped(
  labels: string[],
  series: { name: string; values: (number | null)[] }[],
  axisName = 'Harga (Rp)',
): EChartsOption {
  const c = palette();
  return {
    ...base(),
    legend: { top: 0, textStyle: { color: c.text, fontSize: 11 } },
    grid: { left: 20, right: 20, top: 40, bottom: 20, containLabel: true },
    xAxis: {
      type: 'value',
      splitNumber: 3,
      name: axisName,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: labels,
      axisLabel: { hideOverlap: true, color: c.text, width: 130, overflow: 'truncate' },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: series.map((s, i) => ({
      type: 'bar',
      name: s.name,
      data: s.values,
      barMaxWidth: 22,
      itemStyle: { color: i === 0 ? c.accent : c.neutral, borderRadius: [0, 3, 3, 0] },
    })),
  };
}
export function evaluationScatter(rows: Observation[], residual = false): EChartsOption {
  const c = palette();
  const low = Math.min(...rows.map((r) => Math.min(r.actual, r.predicted)));
  const high = Math.max(...rows.map((r) => Math.max(r.actual, r.predicted)));
  return {
    ...base(),
    xAxis: {
      type: 'value',
      name: residual ? 'Estimasi (Rp)' : 'Aktual (Rp)',
      scale: true,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    yAxis: {
      type: 'value',
      name: residual ? 'Residual (Rp)' : 'Estimasi (Rp)',
      scale: true,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    series: [
      {
        type: 'scatter',
        name: residual ? 'Residual testing' : 'Prediksi testing',
        data: rows.map((r) => (residual ? [r.predicted, r.residual] : [r.actual, r.predicted])),
        symbolSize: 6,
        itemStyle: { color: c.accent, opacity: 0.65 },
        markLine: residual
          ? {
              data: [{ yAxis: 0 }],
              symbol: 'none',
              label: { show: false },
              lineStyle: { color: c.ink, type: 'dashed' },
            }
          : undefined,
      },
      ...(!residual
        ? [
            {
              type: 'line' as const,
              name: 'Referensi ideal',
              data: [
                [low, low],
                [high, high],
              ],
              symbol: 'none',
              lineStyle: { color: c.ink, type: 'dashed' as const, width: 1 },
              silent: true,
            },
          ]
        : []),
    ],
  };
}
export function coefficients(data: Coefficients): EChartsOption {
  const c = palette();
  const rows = [...data.coefficients]
    .sort((a, b) => Math.abs(b.coefficient) - Math.abs(a.coefficient))
    .slice(0, 12)
    .reverse();
  return {
    ...base(),
    grid: { left: 20, right: 20, top: 20, bottom: 20, containLabel: true },
    xAxis: {
      type: 'value',
      splitNumber: 3,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'dashed' } },
    },
    yAxis: {
      type: 'category',
      data: rows.map((r) => r.feature),
      axisLabel: { hideOverlap: true, color: c.text, width: 155, overflow: 'truncate' },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        type: 'bar',
        name: 'Koefisien (IDR per unit transformasi)',
        data: rows.map((r) => ({
          value: r.coefficient,
          itemStyle: { color: r.coefficient >= 0 ? c.accent : c.ink },
        })),
        barMaxWidth: 18,
      },
    ],
  };
}
export function heatmap(data: Relationships['correlations']): EChartsOption {
  const c = palette();
  return {
    ...base(),
    grid: { left: 20, right: 25, top: 10, bottom: 70, containLabel: true },
    xAxis: {
      type: 'category',
      data: data.features.map((x) => labels[x] ?? x),
      axisLabel: { hideOverlap: true, color: c.text, fontSize: 10 },
    },
    yAxis: {
      type: 'category',
      data: data.features.map((x) => labels[x] ?? x),
      axisLabel: { hideOverlap: true, color: c.text, fontSize: 10 },
    },
    visualMap: {
      min: -1,
      max: 1,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      inRange: { color: [c.ink, c.surface, c.accent] },
      textStyle: { color: c.text },
    },
    series: [
      {
        type: 'heatmap',
        data: data.matrix.flatMap((line, i) =>
          line.flatMap((v, j) => (v === null ? [] : [[j, i, v]])),
        ),
        label: {
          show: true,
          formatter: (p) => (Array.isArray(p.value) ? number(Number(p.value[2]), 2) : ''),
        },
        itemStyle: { borderWidth: 2, borderColor: c.surface },
      },
    ],
  };
}
