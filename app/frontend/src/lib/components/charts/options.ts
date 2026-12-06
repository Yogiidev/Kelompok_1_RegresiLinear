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
  const _mode = appState.theme;
  const s = getComputedStyle(document.documentElement);
  const categories = Array.from({ length: 10 }, (_, i) =>
    s.getPropertyValue(`--chart-cat-${i + 1}`).trim(),
  );
  return {
    accent: s.getPropertyValue('--color-accent').trim(),
    neutral: s.getPropertyValue('--chart-neutral').trim(),
    ink: s.getPropertyValue('--chart-ink').trim(),
    text: s.getPropertyValue('--text-secondary').trim(),
    border: s.getPropertyValue('--border').trim(),
    surface: s.getPropertyValue('--surface').trim(),
    warning: s.getPropertyValue('--warning').trim(),
    heatNeg: s.getPropertyValue('--chart-neg').trim(),
    heatPos: s.getPropertyValue('--chart-pos').trim(),
    categories,
  };
}

function base(): EChartsOption {
  const c = palette();
  return {
    color: c.categories,
    grid: { left: 20, right: 25, top: 35, bottom: 25, containLabel: true },
    tooltip: {
      trigger: 'item',
      valueFormatter: (value) =>
        typeof value === 'number' ? number(value, 2) : String(value ?? ''),
      renderMode: 'richText',
      backgroundColor: c.surface,
      textStyle: { color: c.ink, fontSize: 12 },
      borderColor: c.ink,
      borderWidth: 1,
    },
    xAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { hideOverlap: true, color: c.text },
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
    },
    yAxis: {
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { hideOverlap: true, color: c.text },
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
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
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
    },
    series: [
      {
        type: 'custom',
        name: 'Listing historis',
        data: bins.map((b) => [b.lower, b.upper, b.count]),
        encode: { x: [0, 1], y: 2, tooltip: [0, 1, 2] },
        dimensions: ['Batas bawah', 'Batas atas', 'Jumlah'],
        renderItem: (params, api) => {
          const a = api.coord([Number(api.value(0)), 0]);
          const b = api.coord([Number(api.value(1)), Number(api.value(2))]);
          return {
            type: 'rect',
            transition: ['shape'],
            shape: {
              x: a[0] + 1,
              y: b[1],
              width: Math.max(3, b[0] - a[0] - 2),
              height: Math.max(0, a[1] - b[1]),
              r: [4, 4, 0, 0],
            },
            enterFrom: {
              shape: {
                y: a[1],
                height: 0,
              },
            },
            style: { fill: c.categories[params.dataIndex % c.categories.length] },
          };
        },
        animationDuration: 780,
        animationDelay: (idx: number) => Math.min(idx * 35, 350),
      },
      {
        type: 'line',
        data: [],
        markLine: {
          silent: true,
          symbol: 'none',
          label: { fontSize: 10, color: c.ink, position: 'insideEndTop', formatter: '{b}' },
          data: markers.map((m, i) => ({
            name: m.label,
            xAxis: m.price,
            lineStyle: {
              color: c.categories[i % c.categories.length],
              type: i === 0 ? 'solid' : 'dashed',
              width: i === 0 ? 2 : 1.5,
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
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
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
        data: rows.map((r, i) => ({
          value: r[metric],
          itemStyle: {
            color: c.categories[(rows.length - 1 - i) % c.categories.length],
            borderRadius: [0, 5, 5, 0],
          },
        })),
        barMaxWidth: 22,
        animationDuration: 800,
        animationDelay: (idx: number) => Math.min(idx * 45, 400),
      },
    ],
  };
}

export function scatter(points: Point[], x = 'mileage'): EChartsOption {
  const c = palette();
  const buckets = [
    { name: 'Sebelum 2016', test: (yr: number) => yr < 2016, color: c.categories[6] },
    { name: '2016 s.d. 2017', test: (yr: number) => yr >= 2016 && yr <= 2017, color: c.categories[2] },
    { name: '2018 s.d. 2019', test: (yr: number) => yr >= 2018 && yr <= 2019, color: c.categories[1] },
    { name: '2020 s.d. 2021', test: (yr: number) => yr >= 2020 && yr <= 2021, color: c.categories[3] },
    { name: '2022 ke atas', test: (yr: number) => yr >= 2022, color: c.categories[0] },
  ];
  const series = buckets
    .map((bucket) => ({
      type: 'scatter' as const,
      name: bucket.name,
      data: points
        .filter((p) => bucket.test(p.production_year))
        .map((p) => [x === 'mileage' ? p.mileage : p.production_year, p.price]),
      symbolSize: 7,
      itemStyle: { color: bucket.color, opacity: 0.78 },
      animationDuration: 750,
      animationDelay: (idx: number) => Math.min(idx * 3, 350),
    }))
    .filter((s) => s.data.length > 0);

  return {
    ...base(),
    legend: { top: 0, textStyle: { color: c.text, fontSize: 11 } },
    grid: { left: 20, right: 25, top: 42, bottom: 25, containLabel: true },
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
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
    },
    yAxis: {
      type: 'value',
      name: 'Harga (Rp)',
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
    },
    series,
  };
}

export function grouped(
  labels: string[],
  series: { name: string; values: (number | null)[] }[],
  axisName = 'Harga (Rp)',
): EChartsOption {
  const c = palette();
  const singleSeries = series.length === 1;
  return {
    ...base(),
    legend: singleSeries
      ? undefined
      : { top: 0, textStyle: { color: c.text, fontSize: 11 } },
    grid: { left: 20, right: 20, top: singleSeries ? 24 : 40, bottom: 20, containLabel: true },
    xAxis: {
      type: 'value',
      splitNumber: 3,
      name: axisName,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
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
      data: singleSeries
        ? s.values.map((val, j) => ({
            value: val,
            itemStyle: { color: c.categories[j % c.categories.length], borderRadius: [0, 5, 5, 0] },
          }))
        : s.values,
      barMaxWidth: 22,
      itemStyle: singleSeries
        ? undefined
        : { color: c.categories[i % c.categories.length], borderRadius: [0, 5, 5, 0] },
      animationDuration: 800,
      animationDelay: (idx: number) => Math.min(idx * 55, 420),
    })),
  };
}

export function evaluationScatter(rows: Observation[], residual = false): EChartsOption {
  const c = palette();
  const low = Math.min(...rows.map((r) => Math.min(r.actual, r.predicted)));
  const high = Math.max(...rows.map((r) => Math.max(r.actual, r.predicted)));
  return {
    ...base(),
    legend: { top: 0, textStyle: { color: c.text, fontSize: 11 } },
    grid: { left: 20, right: 25, top: 42, bottom: 25, containLabel: true },
    xAxis: {
      type: 'value',
      name: residual ? 'Estimasi (Rp)' : 'Aktual (Rp)',
      scale: true,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
    },
    yAxis: {
      type: 'value',
      name: residual ? 'Residual (Rp)' : 'Estimasi (Rp)',
      scale: true,
      axisLabel: { hideOverlap: true, color: c.text, formatter: (v: number) => compact(v) },
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
    },
    series: residual
      ? [
          {
            type: 'scatter',
            name: 'Residual positif',
            data: rows.filter((r) => r.residual >= 0).map((r) => [r.predicted, r.residual]),
            symbolSize: 6,
            itemStyle: { color: c.categories[1], opacity: 0.72 },
            animationDuration: 750,
            animationDelay: (idx: number) => Math.min(idx * 4, 320),
            markLine: {
              data: [{ yAxis: 0 }],
              symbol: 'none',
              label: { show: false },
              lineStyle: { color: c.ink, type: 'dashed' },
            },
          },
          {
            type: 'scatter',
            name: 'Residual negatif',
            data: rows.filter((r) => r.residual < 0).map((r) => [r.predicted, r.residual]),
            symbolSize: 6,
            itemStyle: { color: c.categories[0], opacity: 0.72 },
            animationDuration: 750,
            animationDelay: (idx: number) => Math.min(idx * 4, 320),
          },
        ]
      : [
          {
            type: 'scatter',
            name: 'Prediksi testing',
            data: rows.map((r) => [r.actual, r.predicted]),
            symbolSize: 6,
            itemStyle: { color: c.categories[2], opacity: 0.72 },
            animationDuration: 750,
            animationDelay: (idx: number) => Math.min(idx * 4, 320),
          },
          {
            type: 'line' as const,
            name: 'Referensi ideal',
            data: [
              [low, low],
              [high, high],
            ],
            symbol: 'none',
            lineStyle: { color: c.categories[0], type: 'dashed' as const, width: 1.5 },
            animationDuration: 700,
            silent: true,
          },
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
      splitLine: { lineStyle: { color: c.border, type: 'solid' } },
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
          itemStyle: {
            color: r.coefficient >= 0 ? c.categories[1] : c.categories[2],
            borderRadius: r.coefficient >= 0 ? [0, 4, 4, 0] : [4, 0, 0, 4],
          },
        })),
        barMaxWidth: 18,
        animationDuration: 800,
        animationDelay: (idx: number) => Math.min(idx * 40, 400),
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
      inRange: { color: [c.heatNeg, c.surface, c.heatPos] },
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
          color: c.ink,
          formatter: (p) => (Array.isArray(p.value) ? number(Number(p.value[2]), 2) : ''),
        },
        itemStyle: { borderWidth: 2, borderColor: c.surface },
        animationDuration: 700,
        animationDelay: (idx: number) => Math.min(idx * 40, 360),
      },
    ],
  };
}
