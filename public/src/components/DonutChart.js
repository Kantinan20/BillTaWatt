/**
 * DonutChart.js — Renders the appliance-breakdown donut chart
 */
import { appliances, calcKwh } from '../store/state.js';
import { chartColors, getChart } from './echarts.js';

/**
 * Render (or re-render) the donut chart and its legend list.
 *
 * @param {HTMLElement} donutEl    - The .donut container element
 * @param {HTMLElement} listEl     - The .breakdown-list <ul> element
 * @param {HTMLElement} [kwhEl]    - Optional centre label element
 * @returns {{ data: object[], total: number }}
 */
export function renderDonut(donutEl, listEl, kwhEl) {
  const data  = appliances.map((a) => ({ ...a, kwh: calcKwh(a) }));
  const total = data.reduce((s, a) => s + a.kwh, 0);
  const chart = getChart(donutEl);

  if (kwhEl) kwhEl.textContent = Math.round(total);

  chart.setOption({
    animationDuration: 450,
    aria: { enabled: true, description: 'สัดส่วนการใช้ไฟฟ้าของเครื่องใช้ไฟฟ้าในบ้าน' },
    tooltip: {
      trigger: 'item',
      textStyle: { fontFamily: chartColors.font },
      formatter: (item) => `${item.name}<br/><strong>${item.value.toFixed(1)} kWh (${item.percent}%)</strong>`,
    },
    series: [{
      type: 'pie',
      radius: ['62%', '84%'],
      center: ['50%', '50%'],
      clockwise: true,
      avoidLabelOverlap: true,
      label: { show: false },
      itemStyle: { borderColor: '#fff', borderWidth: 2, borderRadius: 4 },
      emphasis: { scale: true, scaleSize: 5 },
      data: total > 0
        ? data.map((appliance) => ({
          name: appliance.name,
          value: appliance.kwh,
          itemStyle: { color: appliance.color },
        }))
        : [{ name: 'ยังไม่มีการใช้ไฟ', value: 1, itemStyle: { color: chartColors.line } }],
    }],
  }, true);

  if (listEl) {
    listEl.innerHTML = data.map((a) =>
      `<li>
         <div><i class="dot" style="background:${a.color}"></i>${a.name}</div>
         <b>${Math.round(a.kwh)} kWh</b>
       </li>`
    ).join('');
  }

  return { data, total };
}
