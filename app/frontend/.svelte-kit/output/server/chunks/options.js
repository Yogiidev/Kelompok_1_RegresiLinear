import { At as attr, n as attr_style } from "./server.js";
import "./button.js";
import { t as appState } from "./app.svelte.js";
import { a as number, r as labels, t as compact } from "./format.js";
import { use } from "echarts/core";
import { BarChart, CustomChart, HeatmapChart, LineChart, ScatterChart } from "echarts/charts";
import { AriaComponent, GridComponent, LegendComponent, MarkLineComponent, TooltipComponent, VisualMapComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
// node_modules/bits-ui/dist/internal/css-escape.js
/**
* https://github.com/mathiasbynens/CSS.escape
*
* @param value - The value to escape for use as a CSS identifier
* @returns The escaped CSS identifier string
*/
function cssEscape(value) {
	if (typeof CSS !== "undefined" && typeof CSS.escape === "function") return CSS.escape(value);
	const length = value.length;
	let index = -1;
	let codeUnit;
	let result = "";
	const firstCodeUnit = value.charCodeAt(0);
	if (length === 1 && firstCodeUnit === 45) return "\\" + value;
	while (++index < length) {
		codeUnit = value.charCodeAt(index);
		if (codeUnit === 0) {
			result += "�";
			continue;
		}
		if (codeUnit >= 1 && codeUnit <= 31 || codeUnit === 127 || index === 0 && codeUnit >= 48 && codeUnit <= 57 || index === 1 && codeUnit >= 48 && codeUnit <= 57 && firstCodeUnit === 45) {
			result += "\\" + codeUnit.toString(16) + " ";
			continue;
		}
		if (codeUnit >= 128 || codeUnit === 45 || codeUnit === 95 || codeUnit >= 48 && codeUnit <= 57 || codeUnit >= 65 && codeUnit <= 90 || codeUnit >= 97 && codeUnit <= 122) {
			result += value.charAt(index);
			continue;
		}
		result += "\\" + value.charAt(index);
	}
	return result;
}
// src/lib/components/charts/BaseChart.svelte
function BaseChart($$renderer, $$props) {
	$$renderer.component(($$renderer) => {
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
			CanvasRenderer
		]);
		let { options, label, height = 300 } = $$props;
		$$renderer.push(`<div class="chart" role="img"${attr("aria-label", label)}${attr_style("", { height: `${height}px` })}></div>`);
	});
}
// src/lib/components/charts/options.ts
function palette() {
	appState.theme;
	const s = getComputedStyle(document.documentElement);
	const categories = Array.from({ length: 10 }, (_, i) => s.getPropertyValue(`--chart-cat-${i + 1}`).trim());
	return {
		accent: s.getPropertyValue("--color-accent").trim(),
		neutral: s.getPropertyValue("--chart-neutral").trim(),
		ink: s.getPropertyValue("--chart-ink").trim(),
		text: s.getPropertyValue("--text-secondary").trim(),
		border: s.getPropertyValue("--border").trim(),
		surface: s.getPropertyValue("--surface").trim(),
		warning: s.getPropertyValue("--warning").trim(),
		heatNeg: s.getPropertyValue("--chart-neg").trim(),
		heatPos: s.getPropertyValue("--chart-pos").trim(),
		categories
	};
}
function base() {
	const c = palette();
	return {
		color: c.categories,
		grid: {
			left: 20,
			right: 25,
			top: 35,
			bottom: 25,
			containLabel: true
		},
		tooltip: {
			trigger: "item",
			valueFormatter: (value) => typeof value === "number" ? number(value, 2) : String(value ?? ""),
			renderMode: "richText",
			backgroundColor: c.surface,
			textStyle: {
				color: c.ink,
				fontSize: 12
			},
			borderColor: c.ink,
			borderWidth: 1
		},
		xAxis: {
			axisLine: { show: false },
			axisTick: { show: false },
			axisLabel: {
				hideOverlap: true,
				color: c.text
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		yAxis: {
			axisLine: { show: false },
			axisTick: { show: false },
			axisLabel: {
				hideOverlap: true,
				color: c.text
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		}
	};
}
function histogram(data, markers = [], axisName = "Harga (Rp)", nonnegative = true) {
	const c = palette();
	const bins = data.bins;
	const min = Math.min(...bins.map((b) => b.lower), ...markers.map((m) => m.price));
	const max = Math.max(...bins.map((b) => b.upper), ...markers.map((m) => m.price));
	const span = Math.max(max - min, max * .02, 1);
	return {
		...base(),
		grid: {
			left: 20,
			right: 22,
			top: 46,
			bottom: 30,
			containLabel: true
		},
		xAxis: {
			type: "value",
			splitNumber: 3,
			name: axisName,
			nameLocation: "middle",
			nameGap: 27,
			min: nonnegative ? Math.max(0, min - span * .07) : min - span * .07,
			max: max + span * .07,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => compact(v)
			},
			splitLine: { show: false }
		},
		yAxis: {
			type: "value",
			name: "Jumlah kendaraan",
			minInterval: 1,
			axisLabel: {
				hideOverlap: true,
				color: c.text
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		series: [{
			type: "custom",
			name: "Listing historis",
			data: bins.map((b) => [
				b.lower,
				b.upper,
				b.count
			]),
			encode: {
				x: [0, 1],
				y: 2,
				tooltip: [
					0,
					1,
					2
				]
			},
			dimensions: [
				"Batas bawah",
				"Batas atas",
				"Jumlah"
			],
			renderItem: (params, api) => {
				const a = api.coord([Number(api.value(0)), 0]);
				const b = api.coord([Number(api.value(1)), Number(api.value(2))]);
				return {
					type: "rect",
					transition: ["shape"],
					shape: {
						x: a[0] + 1,
						y: b[1],
						width: Math.max(3, b[0] - a[0] - 2),
						height: Math.max(0, a[1] - b[1]),
						r: [
							4,
							4,
							0,
							0
						]
					},
					enterFrom: { shape: {
						y: a[1],
						height: 0
					} },
					style: { fill: c.categories[params.dataIndex % c.categories.length] }
				};
			},
			animationDuration: 780,
			animationDelay: (idx) => Math.min(idx * 35, 350)
		}, {
			type: "line",
			data: [],
			markLine: {
				silent: true,
				symbol: "none",
				label: {
					fontSize: 10,
					color: c.ink,
					position: "insideEndTop",
					formatter: "{b}"
				},
				data: markers.map((m, i) => ({
					name: m.label,
					xAxis: m.price,
					lineStyle: {
						color: c.categories[i % c.categories.length],
						type: i === 0 ? "solid" : "dashed",
						width: i === 0 ? 2 : 1.5
					}
				}))
			}
		}]
	};
}
function bars(groups, metric = "average_price") {
	const c = palette();
	const rows = [...groups].sort((a, b) => a[metric] - b[metric]).slice(-10);
	return {
		...base(),
		xAxis: {
			type: "value",
			splitNumber: 3,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => metric === "count" ? number(v) : compact(v)
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		yAxis: {
			type: "category",
			data: rows.map((r) => String(r.category)),
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				width: 95,
				overflow: "truncate"
			},
			axisLine: { show: false },
			axisTick: { show: false }
		},
		series: [{
			type: "bar",
			name: metric === "count" ? "Jumlah kendaraan" : "Rata-rata harga (Rp)",
			data: rows.map((r, i) => ({
				value: r[metric],
				itemStyle: {
					color: c.categories[(rows.length - 1 - i) % c.categories.length],
					borderRadius: [
						0,
						5,
						5,
						0
					]
				}
			})),
			barMaxWidth: 22,
			animationDuration: 800,
			animationDelay: (idx) => Math.min(idx * 45, 400)
		}]
	};
}
function scatter(points, x = "mileage") {
	const c = palette();
	const series = [
		{
			name: "Sebelum 2016",
			test: (yr) => yr < 2016,
			color: c.categories[6]
		},
		{
			name: "2016 s.d. 2017",
			test: (yr) => yr >= 2016 && yr <= 2017,
			color: c.categories[2]
		},
		{
			name: "2018 s.d. 2019",
			test: (yr) => yr >= 2018 && yr <= 2019,
			color: c.categories[1]
		},
		{
			name: "2020 s.d. 2021",
			test: (yr) => yr >= 2020 && yr <= 2021,
			color: c.categories[3]
		},
		{
			name: "2022 ke atas",
			test: (yr) => yr >= 2022,
			color: c.categories[0]
		}
	].map((bucket) => ({
		type: "scatter",
		name: bucket.name,
		data: points.filter((p) => bucket.test(p.production_year)).map((p) => [x === "mileage" ? p.mileage : p.production_year, p.price]),
		symbolSize: 7,
		itemStyle: {
			color: bucket.color,
			opacity: .78
		},
		animationDuration: 750,
		animationDelay: (idx) => Math.min(idx * 3, 350)
	})).filter((s) => s.data.length > 0);
	return {
		...base(),
		legend: {
			top: 0,
			textStyle: {
				color: c.text,
				fontSize: 11
			}
		},
		grid: {
			left: 20,
			right: 25,
			top: 42,
			bottom: 25,
			containLabel: true
		},
		xAxis: {
			type: "value",
			splitNumber: 4,
			name: x === "mileage" ? "Jarak tempuh (km)" : "Tahun produksi",
			nameLocation: "middle",
			nameGap: 28,
			scale: true,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => x === "production_year" ? String(v) : number(v)
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		yAxis: {
			type: "value",
			name: "Harga (Rp)",
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => compact(v)
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		series
	};
}
function grouped(labels, series, axisName = "Harga (Rp)") {
	const c = palette();
	const singleSeries = series.length === 1;
	return {
		...base(),
		legend: singleSeries ? void 0 : {
			top: 0,
			textStyle: {
				color: c.text,
				fontSize: 11
			}
		},
		grid: {
			left: 20,
			right: 20,
			top: singleSeries ? 24 : 40,
			bottom: 20,
			containLabel: true
		},
		xAxis: {
			type: "value",
			splitNumber: 3,
			name: axisName,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => compact(v)
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		yAxis: {
			type: "category",
			data: labels,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				width: 130,
				overflow: "truncate"
			},
			axisLine: { show: false },
			axisTick: { show: false }
		},
		series: series.map((s, i) => ({
			type: "bar",
			name: s.name,
			data: singleSeries ? s.values.map((val, j) => ({
				value: val,
				itemStyle: {
					color: c.categories[j % c.categories.length],
					borderRadius: [
						0,
						5,
						5,
						0
					]
				}
			})) : s.values,
			barMaxWidth: 22,
			itemStyle: singleSeries ? void 0 : {
				color: c.categories[i % c.categories.length],
				borderRadius: [
					0,
					5,
					5,
					0
				]
			},
			animationDuration: 800,
			animationDelay: (idx) => Math.min(idx * 55, 420)
		}))
	};
}
function evaluationScatter(rows, residual = false) {
	const c = palette();
	const low = Math.min(...rows.map((r) => Math.min(r.actual, r.predicted)));
	const high = Math.max(...rows.map((r) => Math.max(r.actual, r.predicted)));
	return {
		...base(),
		legend: {
			top: 0,
			textStyle: {
				color: c.text,
				fontSize: 11
			}
		},
		grid: {
			left: 20,
			right: 25,
			top: 42,
			bottom: 25,
			containLabel: true
		},
		xAxis: {
			type: "value",
			name: residual ? "Estimasi (Rp)" : "Aktual (Rp)",
			scale: true,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => compact(v)
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		yAxis: {
			type: "value",
			name: residual ? "Residual (Rp)" : "Estimasi (Rp)",
			scale: true,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => compact(v)
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		series: residual ? [{
			type: "scatter",
			name: "Residual positif",
			data: rows.filter((r) => r.residual >= 0).map((r) => [r.predicted, r.residual]),
			symbolSize: 6,
			itemStyle: {
				color: c.categories[1],
				opacity: .72
			},
			animationDuration: 750,
			animationDelay: (idx) => Math.min(idx * 4, 320),
			markLine: {
				data: [{ yAxis: 0 }],
				symbol: "none",
				label: { show: false },
				lineStyle: {
					color: c.ink,
					type: "dashed"
				}
			}
		}, {
			type: "scatter",
			name: "Residual negatif",
			data: rows.filter((r) => r.residual < 0).map((r) => [r.predicted, r.residual]),
			symbolSize: 6,
			itemStyle: {
				color: c.categories[0],
				opacity: .72
			},
			animationDuration: 750,
			animationDelay: (idx) => Math.min(idx * 4, 320)
		}] : [{
			type: "scatter",
			name: "Prediksi testing",
			data: rows.map((r) => [r.actual, r.predicted]),
			symbolSize: 6,
			itemStyle: {
				color: c.categories[2],
				opacity: .72
			},
			animationDuration: 750,
			animationDelay: (idx) => Math.min(idx * 4, 320)
		}, {
			type: "line",
			name: "Referensi ideal",
			data: [[low, low], [high, high]],
			symbol: "none",
			lineStyle: {
				color: c.categories[0],
				type: "dashed",
				width: 1.5
			},
			animationDuration: 700,
			silent: true
		}]
	};
}
function coefficients(data) {
	const c = palette();
	const rows = [...data.coefficients].sort((a, b) => Math.abs(b.coefficient) - Math.abs(a.coefficient)).slice(0, 12).reverse();
	return {
		...base(),
		grid: {
			left: 20,
			right: 20,
			top: 20,
			bottom: 20,
			containLabel: true
		},
		xAxis: {
			type: "value",
			splitNumber: 3,
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				formatter: (v) => compact(v)
			},
			splitLine: { lineStyle: {
				color: c.border,
				type: "solid"
			} }
		},
		yAxis: {
			type: "category",
			data: rows.map((r) => r.feature),
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				width: 155,
				overflow: "truncate"
			},
			axisLine: { show: false },
			axisTick: { show: false }
		},
		series: [{
			type: "bar",
			name: "Koefisien (IDR per unit transformasi)",
			data: rows.map((r) => ({
				value: r.coefficient,
				itemStyle: {
					color: r.coefficient >= 0 ? c.categories[1] : c.categories[2],
					borderRadius: r.coefficient >= 0 ? [
						0,
						4,
						4,
						0
					] : [
						4,
						0,
						0,
						4
					]
				}
			})),
			barMaxWidth: 18,
			animationDuration: 800,
			animationDelay: (idx) => Math.min(idx * 40, 400)
		}]
	};
}
function heatmap(data) {
	const c = palette();
	return {
		...base(),
		grid: {
			left: 20,
			right: 25,
			top: 10,
			bottom: 70,
			containLabel: true
		},
		xAxis: {
			type: "category",
			data: data.features.map((x) => labels[x] ?? x),
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				fontSize: 10
			}
		},
		yAxis: {
			type: "category",
			data: data.features.map((x) => labels[x] ?? x),
			axisLabel: {
				hideOverlap: true,
				color: c.text,
				fontSize: 10
			}
		},
		visualMap: {
			min: -1,
			max: 1,
			orient: "horizontal",
			left: "center",
			bottom: 0,
			inRange: { color: [
				c.heatNeg,
				c.surface,
				c.heatPos
			] },
			textStyle: { color: c.text }
		},
		series: [{
			type: "heatmap",
			data: data.matrix.flatMap((line, i) => line.flatMap((v, j) => v === null ? [] : [[
				j,
				i,
				v
			]])),
			label: {
				show: true,
				color: c.ink,
				formatter: (p) => Array.isArray(p.value) ? number(Number(p.value[2]), 2) : ""
			},
			itemStyle: {
				borderWidth: 2,
				borderColor: c.surface
			},
			animationDuration: 700,
			animationDelay: (idx) => Math.min(idx * 40, 360)
		}]
	};
}
export { heatmap as a, BaseChart as c, grouped as i, cssEscape as l, coefficients as n, histogram as o, evaluationScatter as r, scatter as s, bars as t };

//# sourceMappingURL=options.js.map