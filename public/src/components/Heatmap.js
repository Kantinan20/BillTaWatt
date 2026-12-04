/**
 * Heatmap.js — 7-day × 24-hour usage heatmap component
 */
import { seed } from '../utils/seed.js';
import { chartColors, getChart } from './echarts.js';

const DAYS  = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'];
const HOURS = Array.from({ length: 24 }, (_, h) => h);

/**
 * Render the 7-day × 24-hour usage heatmap.
 *
 * @param {HTMLElement} gridEl   - Target heatmap chart container
 * @param {number}      seedVal  - Seed for deterministic data (default 13)
 */
export function renderHeatmap(gridEl, seedVal = 13) {
  const r = seed(seedVal);
  const data = [];

  DAYS.forEach((day, dayIndex) => {
    HOURS.forEach((hour) => {
      const raw = r();
      const isPeak = (hour >= 6 && hour <= 8) || (hour >= 18 && hour <= 22);
      const pattern = isPeak ? raw * 0.5 + 0.5 : raw * 0.5;
      data.push([hour, dayIndex, +(pattern * 3).toFixed(2)]);
    });
  });

  const chart = getChart(gridEl);
  chart.setOption({
    animationDuration: 350,
    aria: { enabled: true, description: 'แผนที่ความร้อนแสดงการใช้ไฟรายชั่วโมงย้อนหลัง 7 วัน' },
    grid: { left: 42, right: 18, top: 12, bottom: 56 },
    tooltip: {
      position: 'top',
      textStyle: { fontFamily: chartColors.font },
      formatter: (item) => {
        const [hour, dayIndex, value] = item.data;
        return `${DAYS[dayIndex]} ${String(hour).padStart(2, '0')}:00<br/><strong>${value.toFixed(2)} kWh</strong>`;
      },
    },
    xAxis: {
      type: 'category',
      data: HOURS.map(String),
      axisLabel: {
        color: chartColors.muted,
        fontFamily: chartColors.mono,
        fontSize: 9,
        interval: 5,
        formatter: (value) => `${value}:00`,
      },
      axisLine: { lineStyle: { color: chartColors.line } },
      axisTick: { show: false },
      splitArea: { show: false },
    },
    yAxis: {
      type: 'category',
      data: DAYS,
      inverse: true,
      axisLabel: { color: chartColors.ink, fontFamily: chartColors.font, fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
      splitArea: { show: false },
    },
    visualMap: {
      show: false,
      min: 0,
      max: 3,
      inRange: { color: ['#e5ebe5', '#9fcfbb', '#4da882', chartColors.green, chartColors.orange] },
    },
    series: [{
      type: 'heatmap',
      data,
      itemStyle: { borderColor: '#fff', borderWidth: 2 },
      emphasis: { itemStyle: { borderColor: chartColors.ink, borderWidth: 1 } },
    }],
  }, true);
}
