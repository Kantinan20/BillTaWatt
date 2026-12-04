/**
 * home.js — Entry point for index.html (home page)
 *
 * Imports from shared modules; keeps this file focused on
 * orchestration and event wiring only.
 */
import { appliances, RATE, calcTotals, saveAppliances } from '../store/state.js';
import { money }                                        from '../utils/format.js';
import { renderDonut }                                  from '../components/DonutChart.js';
import { renderBarChart }                               from '../components/BarChart.js';
import { showToast }                                    from '../components/Toast.js';
import { uploadBillOCR }                                from '../services/api.js';

// ── Stats render ─────────────────────────────────────────────
function render() {
  const { items, totalKwh, totalCost, dailyKwh, usagePct } = calcTotals();

  document.querySelector('#totalKwh').innerHTML   = `${Math.round(totalKwh)} <b>kWh</b>`;
  document.querySelector('#totalCost').textContent = money(totalCost);
  document.querySelector('#unitRate').textContent  = `฿ ${RATE.toFixed(2)}`;

  const dailyLabel = document.querySelector('#totalKwh + small');
  if (dailyLabel) dailyLabel.textContent = `เฉลี่ย ${dailyKwh.toFixed(1)} kWh / วัน`;

  // AI insight card
  const acKwh    = items[0].kwh;
  const possible = acKwh * RATE * 0.25;
  document.querySelector('#acPercent').textContent = `${Math.round((acKwh / totalKwh) * 100)}%`;
  document.querySelector('#acSave').textContent    = `${money(possible)}/เดือน`;
  document.querySelector('#saving').textContent    = money(possible + 88);

  // Donut
  renderDonut(
    document.querySelector('#donutChart'),
    document.querySelector('#breakdownList'),
    document.querySelector('#donutKwh'),
  );

  const meterFill = document.querySelector('#meterFill');
  const usageCaption = document.querySelector('#usageCaption');
  const usageState = document.querySelector('#usageState');
  if (meterFill && usageCaption && usageState) {
    meterFill.style.width = `${usagePct}%`;
    usageCaption.textContent = `ใช้ไป ${usagePct}% ของเป้าหมายเดือนนี้`;
    usageState.textContent = usagePct > 85 ? 'ควรลดการใช้ไฟ' : 'ควบคุมได้ดี';
  }
}

// ── Trend chart ──────────────────────────────────────────────
function drawChart() {
  renderBarChart(document.querySelector('#chart'), [310, 328, 337, 321, 342, 356]);
}

// ── Appliance dialog ─────────────────────────────────────────
function openApplianceForm() {
  const form = document.querySelector('#applianceForm');
  form.innerHTML = appliances.map((a, i) =>
    `<div class="appliance-row">
       <label>${a.name}<small>กำลังไฟ ${a.watts.toLocaleString()} W</small></label>
       <label>
         <input type="number" min="0" step="0.1" data-i="${i}" data-type="hours" value="${a.hours}">
         <small>ชม./วัน</small>
       </label>
       <label>
         <input type="number" min="0" step="10" data-i="${i}" data-type="watts" value="${a.watts}">
         <small>วัตต์</small>
       </label>
     </div>`
  ).join('');
  document.querySelector('#applianceDialog').showModal();
}

// ── OCR upload ───────────────────────────────────────────────
async function handleBillUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  showToast(`กำลังประมวลผล "${file.name}" ด้วย OCR`);

  try {
    const result = await uploadBillOCR(file);
    document.querySelector('#ocrResult').classList.remove('hidden');
    const inputs = document.querySelectorAll('.ocr-fields input');
    inputs[0].value = result.billing_period ?? 'ไม่พบข้อมูล';
    inputs[1].value = result.usage_kwh      ? `${result.usage_kwh} kWh` : 'ไม่พบข้อมูล';
    inputs[2].value = result.amount_baht    ? `${result.amount_baht} บาท` : 'ไม่พบข้อมูล';
    showToast(result.message ?? 'อ่านข้อมูลจากบิลสำเร็จ · โปรดตรวจทานก่อนบันทึก');
  } catch (err) {
    if (err.message === 'NO_API') {
      document.querySelector('#ocrResult').classList.remove('hidden');
      setTimeout(() => showToast('โหมดสาธิต: กรุณาตรวจทานผลลัพธ์ก่อนบันทึก'), 600);
    } else {
      showToast('ไม่สามารถเชื่อมต่อบริการ OCR ได้ — ลองใหม่อีกครั้ง');
    }
  }
}

// ── Event wiring ─────────────────────────────────────────────
document.querySelector('#openAppliance').addEventListener('click', openApplianceForm);

document.querySelector('#recalculate').addEventListener('click', () => {
  document.querySelectorAll('#applianceForm input').forEach((input) => {
    const val = Math.max(0, Number(input.value) || 0);
    appliances[input.dataset.i][input.dataset.type] = val;
  });
  saveAppliances();
  render();
  showToast('อัปเดตการวิเคราะห์จากข้อมูลใหม่แล้ว');
});

document.querySelector('#billUpload').addEventListener('change', handleBillUpload);

document.querySelector('#saveBill').addEventListener('click',
  () => showToast('บันทึกบิลค่าไฟลงในแดชบอร์ดแล้ว')
);

document.querySelector('#applyAdvice').addEventListener('click', () => {
  appliances[0].hours = 6.5;
  saveAppliances();
  render();
  showToast('ใช้แผนประหยัดแอร์แล้ว · ปรับเป็น 26°C และ 22:00–06:00 น.');
});

// ── Init ─────────────────────────────────────────────────────
drawChart();
render();
