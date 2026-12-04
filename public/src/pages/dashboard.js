/**
 * dashboard.js — Entry point for dashboard.html
 *
 * Handles timeline tabs, period navigation, heatmap,
 * comparison panel, and stats detail panel.
 */
import { thaiMonths, thaiDays, thaiDate, money, kwhFmt } from '../utils/format.js';
import { seededArr, seed }                               from '../utils/seed.js';
import { calcTotals }                                    from '../store/state.js';
import { renderHeatmap }                                 from '../components/Heatmap.js';
import { chartColors, getChart }                          from '../components/echarts.js';

// ── State ────────────────────────────────────────────────────
let currentTab    = 'day';
let currentOffset = 0; // 0 = current period, -1 = previous, etc.

// ── Data definitions by tab ──────────────────────────────────
const DATA = {
  day: {
    series(offset) {
      const r = seed(42 + Math.abs(offset));
      return Array.from({ length: 24 }, (_, h) => {
        const base =
          h >= 6  && h <= 8  ? 1.2 :
          h >= 12 && h <= 14 ? 0.9 :
          h >= 18 && h <= 22 ? 2.1 :
          h >= 0  && h <= 5  ? 0.2 : 0.5;
        return +(base * (0.7 + r() * 0.6)).toFixed(2);
      });
    },
    labels: () => Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, '0')}:00`),
    heading: (offset) => {
      const d = new Date(2026, 10, 13 + offset);
      return `การใช้ไฟรายชั่วโมง — ${thaiDate(d)}`;
    },
    period:  (offset) => thaiDate(new Date(2026, 10, 13 + offset)),
    unit: 'kWh',
    threshold: 2.0,
    highlightIdx: 19,
  },

  week: {
    series: (offset) => seededArr(7, 8, 18, 77 + Math.abs(offset)),
    labels: () => Array.from({ length: 7 }, (_, i) => {
      const d = new Date(2026, 10, 7 + i);
      return thaiDays[d.getDay()];
    }),
    heading: (offset) => `การใช้ไฟรายวัน — สัปดาห์ที่ ${Math.abs(offset) + 1}`,
    period:  (offset) => {
      const ws = new Date(2026, 10, 7 + offset * 7);
      const we = new Date(ws); we.setDate(ws.getDate() + 6);
      return `${ws.getDate()}–${we.getDate()} ${thaiMonths[ws.getMonth()]}`;
    },
    unit: 'kWh',
    threshold: 15,
    highlightIdx: 5,
  },

  month: {
    series: (offset) => seededArr(30, 9, 16, 101 + Math.abs(offset)),
    labels: () => Array.from({ length: 30 }, (_, i) => `${i + 1}`),
    heading: (offset) => {
      const d = new Date(2026, 10 - Math.abs(offset), 1);
      return `การใช้ไฟรายวัน — ${thaiMonths[d.getMonth()]} ${d.getFullYear() + 543}`;
    },
    period: (offset) => {
      const d = new Date(2026, 10 - Math.abs(offset), 1);
      return `${thaiMonths[d.getMonth()]} ${d.getFullYear() + 543}`;
    },
    unit: 'kWh/วัน',
    threshold: 14,
    highlightIdx: 12,
  },

  year: {
    series: (offset) => seededArr(12, 280, 420, 55 + Math.abs(offset)),
    labels: () => thaiMonths,
    heading: (offset) => `การใช้ไฟรายเดือน — ปี ${2026 - Math.abs(offset) + 543}`,
    period:  (offset) => `ปี ${2026 - Math.abs(offset) + 543}`,
    unit: 'kWh/เดือน',
    threshold: 380,
    highlightIdx: 10,
  },
};

// ── Usage chart ──────────────────────────────────────────────
function renderChart() {
  const cfg    = DATA[currentTab];
  const values = cfg.series(currentOffset);
  const labels = cfg.labels();
  const total  = values.reduce((a, b) => a + b, 0).toFixed(1);

  document.getElementById('chartHeading').textContent  = cfg.heading(currentOffset);
  document.getElementById('periodLabel').textContent   = cfg.period(currentOffset);
  document.getElementById('chartTotal').textContent    = `รวม ${total} ${cfg.unit}`;

  const chart = getChart(document.getElementById('mainChart'));
  chart.setOption({
    animationDuration: 350,
    aria: { enabled: true, description: cfg.heading(currentOffset) },
    grid: { left: 58, right: 16, top: 20, bottom: 40 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      textStyle: { fontFamily: chartColors.font },
      formatter: (items) => `${items[0].axisValue}<br/><strong>${Number(items[0].value).toFixed(2)} ${cfg.unit}</strong>`,
    },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: {
        color: chartColors.muted,
        fontFamily: chartColors.mono,
        fontSize: 10,
        interval: currentTab === 'day' ? 3 : currentTab === 'month' ? 4 : 0,
      },
      axisLine: { lineStyle: { color: chartColors.line } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      max: (range) => range.max * 1.15,
      splitNumber: 4,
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
      barMaxWidth: currentTab === 'day' ? 18 : 30,
      data: values.map((value, index) => {
        const isCurrent = index === cfg.highlightIdx && currentOffset === 0;
        return {
          value,
          itemStyle: {
            color: isCurrent ? chartColors.lime : value > cfg.threshold ? chartColors.orange : chartColors.green,
            borderRadius: [5, 5, 0, 0],
          },
        };
      }),
      emphasis: { focus: 'series' },
    }],
  }, true);
}

// ── Heatmap renderer ─────────────────────────────────────────
function updateHeatmap() {
  const show = currentTab === 'day' || currentTab === 'week';
  document.getElementById('heatmapSection').style.display = show ? '' : 'none';
  if (show) renderHeatmap(document.getElementById('heatmapGrid'));
}

// ── Comparison panel ─────────────────────────────────────────
const COMPARE_DATA = {
  day:   { labels: ['วันนี้', 'เมื่อวาน', '7 วันก่อน'],           vals: [11.9, 10.4, 12.7], unit: 'kWh' },
  week:  { labels: ['สัปดาห์นี้', 'สัปดาห์ก่อน', '4 สัปดาห์ก่อน'], vals: [84.1, 79.6, 91.3], unit: 'kWh' },
  month: { labels: ['เดือนนี้', 'เดือนก่อน', '3 เดือนก่อน'],       vals: [356, 342, 388],   unit: 'kWh' },
  year:  { labels: ['ปีนี้', 'ปีก่อน', '2 ปีก่อน'],               vals: [3980, 3812, 4120], unit: 'kWh' },
};
const COMPARE_COLORS = [chartColors.lime, chartColors.green, chartColors.sky];

function renderCompare() {
  const { labels, vals, unit } = COMPARE_DATA[currentTab];

  document.getElementById('compareHeading').textContent = `เปรียบเทียบ — ${labels[0]} vs อดีต`;

  const chart = getChart(document.getElementById('compareRows'));
  chart.setOption({
    animationDuration: 350,
    aria: { enabled: true, description: `เปรียบเทียบการใช้ไฟ: ${labels.join(', ')}` },
    grid: { left: 96, right: 122, top: 8, bottom: 8 },
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      textStyle: { fontFamily: chartColors.font },
      formatter: (items) => `${items[0].axisValue}<br/><strong>${Number(items[0].value).toLocaleString('th-TH')} ${unit}</strong>`,
    },
    xAxis: { type: 'value', show: false, max: (range) => range.max * 1.08 },
    yAxis: {
      type: 'category',
      data: labels,
      inverse: true,
      axisLabel: { color: chartColors.ink, fontFamily: chartColors.font, fontSize: 11 },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [{
      type: 'bar',
      barMaxWidth: 22,
      data: vals.map((value, index) => {
        const delta = index === 0 ? '' : ((value - vals[0]) / vals[0] * 100).toFixed(1);
        const change = delta ? `${Number(delta) > 0 ? '↑' : '↓'}${Math.abs(Number(delta))}%` : '';
        return {
          value,
          change,
          itemStyle: { color: COMPARE_COLORS[index], borderRadius: [0, 6, 6, 0] },
        };
      }),
      label: {
        show: true,
        position: 'right',
        distance: 6,
        color: chartColors.ink,
        fontFamily: chartColors.mono,
        fontSize: 10,
        formatter: (item) => `${Number(item.value).toLocaleString('th-TH')} ${unit}${item.data.change ? ` · ${item.data.change}` : ''}`,
      },
      emphasis: { focus: 'series' },
    }],
  }, true);
}

// ── Stats detail ─────────────────────────────────────────────
const STATS_DATA = {
  day:   [
    { k: 'ชั่วโมงพีค',    v: '19:00–22:00', cls: 'warn' },
    { k: 'ชั่วโมงต่ำสุด', v: '02:00–05:00', cls: '' },
    { k: 'kWh รวมวันนี้', v: '11.9 kWh',   cls: '' },
    { k: 'ค่าไฟวันนี้',   v: '฿61.5',       cls: '' },
    { k: 'เทียบเป้าหมาย', v: '-8%',         cls: 'good' },
  ],
  week:  [
    { k: 'วันใช้ไฟมากสุด',  v: 'วันพฤหัสบดี', cls: 'warn' },
    { k: 'วันใช้ไฟน้อยสุด', v: 'วันอาทิตย์',  cls: 'good' },
    { k: 'kWh รวมสัปดาห์',  v: '84.1 kWh',   cls: '' },
    { k: 'ค่าไฟสัปดาห์',    v: '฿435',        cls: '' },
    { k: 'เทียบเป้าหมาย',   v: '+5.6%',       cls: 'warn' },
  ],
  month: [
    { k: 'วันใช้ไฟมากสุด',  v: '15 พ.ย.',  cls: 'warn' },
    { k: 'วันใช้ไฟน้อยสุด', v: '8 พ.ย.',   cls: 'good' },
    { k: 'kWh รวมเดือน',    v: '356 kWh',  cls: '' },
    { k: 'ค่าไฟเดือนนี้',   v: '฿1,842',   cls: '' },
    { k: 'เทียบเป้าหมาย',   v: '+4.2%',    cls: 'warn' },
  ],
  year:  [
    { k: 'เดือนใช้ไฟมากสุด',  v: 'เมษายน',   cls: 'warn' },
    { k: 'เดือนใช้ไฟน้อยสุด', v: 'มกราคม',   cls: 'good' },
    { k: 'kWh รวมปี',         v: '3,980 kWh', cls: '' },
    { k: 'ค่าไฟรวมปี',        v: '฿20,577',   cls: '' },
    { k: 'เทียบปีก่อน',       v: '+4.4%',     cls: 'warn' },
  ],
};

function renderStats() {
  document.getElementById('statsItems').innerHTML =
    STATS_DATA[currentTab].map(({ k, v, cls }) =>
      `<div class="stat-item">
         <span class="sk">${k}</span>
         <span class="sv ${cls}">${v}</span>
       </div>`
    ).join('');
}

// ── Summary cards (synced with shared store) ─────────────────
function renderSummary() {
  const { totalKwh, totalCost, dailyKwh, dailyCost, usagePct } = calcTotals();

  document.getElementById('dashTotalKwh').textContent     = kwhFmt(totalKwh);
  document.getElementById('dashTotalCost').textContent    = money(totalCost);
  document.getElementById('dashDailyKwh').textContent     = `${dailyKwh.toFixed(1)} kWh`;
  document.getElementById('dashDailyCostSub').textContent = `เฉลี่ย ${money(dailyCost)} / วัน`;
  document.getElementById('dashMeterFill').style.width    = `${usagePct}%`;
  document.getElementById('dashUsageCaption').textContent = `ใช้ไป ${usagePct}% ของเป้าหมาย`;
  document.getElementById('dashUsageState').textContent   = usagePct > 85 ? 'ควรลดการใช้ไฟ' : 'ควบคุมได้ดี';

  const daySeries = DATA.day.series(0);
  const peakVal   = Math.max(...daySeries);
  const peakHour  = daySeries.indexOf(peakVal);
  document.getElementById('dashPeakHour').textContent = `${String(peakHour).padStart(2, '0')}:00`;
  document.getElementById('dashPeakSub').textContent  = `ใช้ไฟสูงสุด · ${peakVal.toFixed(1)} kWh`;
}

// ── Full render ──────────────────────────────────────────────
function renderAll() {
  renderSummary();
  renderChart();
  updateHeatmap();
  renderCompare();
  renderStats();
}

// ── Tab buttons ──────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab    = btn.dataset.tab;
    currentOffset = 0;
    renderAll();
  });
});

// ── Period navigation ────────────────────────────────────────
document.getElementById('prevPeriod').addEventListener('click', () => {
  currentOffset -= 1;
  renderAll();
});
document.getElementById('nextPeriod').addEventListener('click', () => {
  if (currentOffset < 0) { currentOffset += 1; renderAll(); }
});

// ── Init ─────────────────────────────────────────────────────
renderAll();
