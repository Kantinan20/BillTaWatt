import * as echarts from 'echarts/core';
import { BarChart, HeatmapChart, LineChart, PieChart } from 'echarts/charts';
import {
  AriaComponent,
  GridComponent,
  TooltipComponent,
  VisualMapComponent,
} from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';

echarts.use([
  AriaComponent,
  BarChart,
  CanvasRenderer,
  GridComponent,
  HeatmapChart,
  LineChart,
  PieChart,
  TooltipComponent,
  VisualMapComponent,
]);

const resizeObserver = typeof ResizeObserver === 'undefined'
  ? null
  : new ResizeObserver((entries) => {
    entries.forEach(({ target }) => {
      const chart = echarts.getInstanceByDom(target);
      if (chart) chart.resize();
    });
  });
const charts = new Set();

if (typeof window !== 'undefined') {
  window.addEventListener('resize', () => {
    charts.forEach((chart) => chart.resize());
  }, { passive: true });
}

export function getChart(container) {
  let chart = echarts.getInstanceByDom(container);
  if (!chart) {
    chart = echarts.init(container, undefined, { renderer: 'canvas' });
    charts.add(chart);
    if (resizeObserver) resizeObserver.observe(container);
  } else {
    chart.resize();
  }
  return chart;
}

export const chartColors = {
  ink: '#16191d',
  muted: '#5f6862',
  line: '#e2e2d8',
  green: '#0c5848',
  lime: '#d5f654',
  orange: '#ff8c42',
  sky: '#9ad0e9',
  softGreen: '#b5cfc2',
  font: '"IBM Plex Sans Thai", sans-serif',
  mono: '"DM Mono", monospace',
};
