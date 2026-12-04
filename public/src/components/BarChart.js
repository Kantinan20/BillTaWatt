import { chartColors, getChart } from './echarts.js';

/**
 * Render vertical bars into containerEl.
 *
 * @param {HTMLElement} containerEl - Target .chart container
 * @param {number[]}    values      - Array of data values
 */
export function renderBarChart(containerEl, values) {
  const last = values.length - 1;
  const chart = getChart(containerEl);

  chart.setOption({
    animationDuration: 450,
    aria: { enabled: true, description: 'แนวโน้มการใช้ไฟฟ้าย้อนหลัง 6 เดือน' },
    grid: { left: 44, right: 12, top: 16, bottom: 8 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      textStyle: { fontFamily: chartColors.font },
      formatter: (items) => `${items[0].axisValue}<br/><strong>${items[0].value} kWh</strong>`,
    },
    xAxis: {
      type: 'category',
      data: ['มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.'],
      axisLabel: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      min: 0,
      splitNumber: 3,
      axisLabel: {
        color: chartColors.muted,
        fontFamily: chartColors.mono,
        fontSize: 10,
        formatter: (value) => `${value}`,
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { lineStyle: { color: chartColors.line, type: 'dashed' } },
    },
    series: [{
      type: 'bar',
      barMaxWidth: 34,
      data: values.map((value, index) => ({
        value,
        itemStyle: {
          color: index === last ? chartColors.lime : chartColors.softGreen,
          borderRadius: [7, 7, 0, 0],
        },
      })),
      emphasis: { focus: 'series' },
    }],
  }, true);
}
