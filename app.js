const STORAGE_KEY = "yazeen_fitness_tracker_v1";
const memoryFallback = { value: null };

const SCHEDULE = {
  6: { name: "Saturday — Push", items: [
    { id: "bench", title: "Flat Barbell Bench Press", sets: "4x8-10", img: svgMachine("Bench") },
    { id: "ohp", title: "Seated Dumbbell Shoulder Press", sets: "3x10-12", img: svgMachine("OHP") },
    { id: "tricep", title: "Cable Tricep Pushdown", sets: "3x12-15", img: svgMachine("Cable") }
  ]},
  0: { name: "Sunday — Pull", items: [
    { id: "lat", title: "Lat Pulldown Machine", sets: "4x10-12", img: svgMachine("Lat") },
    { id: "row", title: "Seated Cable Row", sets: "3x10-12", img: svgMachine("Row") },
    { id: "curl", title: "EZ-Bar Bicep Curl", sets: "3x10-12", img: svgMachine("Curl") }
  ]},
  1: { name: "Monday — Legs", items: [
    { id: "squat", title: "Barbell Back Squat", sets: "4x6-10", img: svgMachine("Squat") },
    { id: "legpress", title: "Leg Press Machine", sets: "3x12", img: svgMachine("Press") },
    { id: "ham", title: "Lying Leg Curl", sets: "3x12-15", img: svgMachine("Ham") }
  ]},
  2: { name: "Tuesday — Upper", items: [
    { id: "inc", title: "Incline Dumbbell Press", sets: "3x10-12", img: svgMachine("Incline") },
    { id: "chestrow", title: "Chest-Supported Row", sets: "3x10-12", img: svgMachine("Row") }
  ]},
  3: { name: "Wednesday — Lower & Core", items: [
    { id: "rdl", title: "Romanian Deadlift", sets: "3x8-10", img: svgMachine("RDL") },
    { id: "plank", title: "Cable Crunch / Plank", sets: "3x45s", img: svgMachine("Core") }
  ]},
  4: { name: "Thursday — Conditioning", items: [
    { id: "tread", title: "Incline Treadmill Walk", sets: "30 min", img: svgMachine("Cardio") },
    { id: "latraise", title: "Lateral Raise Machine", sets: "4x15", img: svgMachine("Delts") }
  ]},
  5: { name: "Friday — Recovery", items: [
    { id: "mobility", title: "Full Body Mobility & Walk", sets: "20 min", img: svgMachine("Rest") }
  ]}
};

function svgMachine(label) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><rect width="240" height="240" rx="24" fill="#102036"/><circle cx="120" cy="96" r="44" fill="#38bdf8" fill-opacity="0.18" stroke="#38bdf8" stroke-width="3"/><text x="120" y="104" text-anchor="middle" fill="#eaf4ff" font-family="sans-serif" font-size="22" font-weight="700">${label}</text><text x="120" y="185" text-anchor="middle" fill="#8fa9c7" font-family="sans-serif" font-size="16">Gym Gear</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function todayISO() { return new Date().toISOString().slice(0, 10); }
function defaultState() { return { theme: "dark", days: {}, reports: [] }; }

function loadState() {
  try {
    const hash = location.hash || "";
    if (hash.startsWith("#data=")) {
      const parsed = JSON.parse(decodeURIComponent(hash.slice(6)));
      if (parsed && typeof parsed === "object") { saveState(parsed); return parsed; }
    }
  } catch (_) {}
  try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw); } catch (_) {}
  return memoryFallback.value ? JSON.parse(memoryFallback.value) : defaultState();
}

function saveState(next) {
  const raw = JSON.stringify(next);
  memoryFallback.value = raw;
  try { localStorage.setItem(STORAGE_KEY, raw); } catch (_) {}
}

let state = loadState();
let currentDate = todayISO();

function ensureDay(d) {
  if (!state.days[d]) state.days[d] = { done: {}, protein: 0, carbs: 0, weight: "", creatine: false, note: "" };
  return state.days[d];
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2200);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme === "light" ? "light" : "dark");
}

function renderAll() {
  applyTheme();
  document.getElementById("datePicker").value = currentDate;
  const monthInput = document.getElementById("monthPicker");
  if (!monthInput.value) monthInput.value = currentDate.slice(0, 7);

  const dayObj = ensureDay(currentDate);
  const plan = SCHEDULE[new Date(currentDate + "T12:00:00").getDay()] || SCHEDULE[5];
  const todayBox = document.getElementById("todayExercises");
  todayBox.innerHTML = `<div style="margin-bottom:8px;"><span class="pill">${plan.name}</span></div>`;
  let doneCount = 0;

  plan.items.forEach(item => {
    const checked = !!dayObj.done[item.id];
    if (checked) doneCount++;
    const row = document.createElement("div");
    row.className = "exercise-row";
    row.innerHTML = `
      <img src="${item.img}" alt="${item.title}" data-lightbox="${item.title}" />
      <div style="flex:1"><div><strong>${item.title}</strong></div><small style="color:var(--muted)">${item.sets}</small></div>
      <input type="checkbox" data-ex-id="${item.id}" ${checked ? "checked" : ""} />
    `;
    todayBox.appendChild(row);
  });

  document.getElementById("kpiDone").textContent = `${doneCount} / ${plan.items.length}`;
  document.getElementById("kpiProtein").textContent = dayObj.protein || 0;
  document.getElementById("kpiCarbs").textContent = dayObj.carbs || 0;
  document.getElementById("creatineCheck").checked = !!dayObj.creatine;
  document.getElementById("proteinInput").value = dayObj.protein || "";
  document.getElementById("carbsInput").value = dayObj.carbs || "";
  document.getElementById("weightInput").value = dayObj.weight || "";
  document.getElementById("noteInput").value = dayObj.note || "";

  renderWeekly();
  renderMonth();
  renderArchive();
}

function renderWeekly() {
  const wrap = document.getElementById("weeklySchedule");
  wrap.innerHTML = "";
  [6, 0, 1, 2, 3, 4, 5].forEach(d => {
    const p = SCHEDULE[d];
    const box = document.createElement("div");
    box.style.marginBottom = "12px";
    box.innerHTML = `<div class="pill" style="margin-bottom:6px;">${p.name}</div>`;
    p.items.forEach(it => {
      const row = document.createElement("div");
      row.className = "exercise-row";
      row.innerHTML = `<img src="${it.img}" alt="${it.title}" data-lightbox="${it.title}" /><div><strong>${it.title}</strong><br><small style="color:var(--muted)">${it.sets}</small></div>`;
      box.appendChild(row);
    });
    wrap.appendChild(box);
  });
}

function renderMonth() {
  const ym = document.getElementById("monthPicker").value || currentDate.slice(0, 7);
  const [y, m] = ym.split("-").map(Number);
  const daysInMonth = new Date(y, m, 0).getDate();
  const grid = document.getElementById("monthGrid");
  grid.innerHTML = "";
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = `${ym}-${String(day).padStart(2, "0")}`;
    const rec = state.days[iso];
    const hasWork = rec && Object.values(rec.done || {}).some(Boolean);
    const cell = document.createElement("div");
    cell.className = "day-cell" + (hasWork ? " done" : "");
    cell.dataset.pickDate = iso;
    cell.innerHTML = `<strong>${day}</strong><br><small>${rec && rec.creatine ? "كرياتين" : "—"}</small>`;
    grid.appendChild(cell);
  }
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function buildMonthlyReportHTML(ym) {
  const entries = Object.entries(state.days).filter(([k]) => k.startsWith(ym)).sort(([a], [b]) => a.localeCompare(b));
  let workoutDays = 0, creatineDays = 0, sumP = 0, sumC = 0, countN = 0;
  const rows = entries.map(([d, v]) => {
    const exDone = Object.values(v.done || {}).filter(Boolean).length;
    if (exDone > 0) workoutDays++;
    if (v.creatine) creatineDays++;
    if (v.protein || v.carbs) { sumP += Number(v.protein || 0); sumC += Number(v.carbs || 0); countN++; }
    return `<tr><td>${d}</td><td>${exDone}</td><td>${v.creatine ? "نعم" : "لا"}</td><td>${v.protein || 0}g</td><td>${v.carbs || 0}g</td><td>${v.weight || "-"}</td><td>${escapeHtml(v.note || "")}</td></tr>`;
  }).join("");
  const avgP = countN ? Math.round(sumP / countN) : 0;
  const avgC = countN ? Math.round(sumC / countN) : 0;
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>تقرير يزن ${ym}</title><style>body{font-family:system-ui,sans-serif;background:#f4f8fc;color:#0f172a;padding:24px}h1{margin:0 0 12px;color:#0369a1}.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}.kpi{background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:12px}.kpi b{display:block;font-size:20px;color:#0284c7}table{width:100%;border-collapse:collapse;background:#fff}th,td{border:1px solid #cbd5e1;padding:8px;text-align:right;font-size:13px}th{background:#e0f2fe}@media print{button{display:none}}</style></head><body><h1>تقرير متابعة يزن — ${ym}</h1><button onclick="window.print()">طباعة / حفظ PDF</button><div class="kpis"><div class="kpi"><span>أيام التمرين</span><b>${workoutDays}</b></div><div class="kpi"><span>أيام الكرياتين</span><b>${creatineDays}</b></div><div class="kpi"><span>متوسط البروتين</span><b>${avgP}g</b></div><div class="kpi"><span>متوسط الكارب</span><b>${avgC}g</b></div></div><table><thead><tr><th>التاريخ</th><th>تمارين</th><th>كرياتين</th><th>بروتين</th><th>كارب</th><th>وزن</th><th>ملاحظة</th></tr></thead><tbody>${rows || "<tr><td colspan='7'>لا توجد بيانات مسجلة لهذا الشهر</td></tr>"}</tbody></table></body></html>`;
}

function renderArchive() {
  const box = document.getElementById("reportArchive");
  box.innerHTML = state.reports.length
    ? state.reports.map(r => `<div style="margin-bottom:6px;"><span class="pill">${r.ym}</span> — تم التوليد ${r.createdAt}</div>`).join("")
    : `<small style="color:var(--muted)">لم يتم حفظ تقارير بعد.</small>`;
}

function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest(".tab-btn");
  if (tabBtn) {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b === tabBtn));
    document.querySelectorAll(".panel").forEach(p => p.classList.toggle("active", p.id === "panel-" + tabBtn.dataset.tab));
    return;
  }
  const closeBtn = e.target.closest("[data-close]");
  if (closeBtn) { closeModal(closeBtn.dataset.close); return; }
  const img = e.target.closest("img[data-lightbox]");
  if (img) {
    document.getElementById("lightboxTitle").textContent = img.dataset.lightbox;
    document.getElementById("lightboxImg").src = img.src;
    openModal("lightboxModal");
    return;
  }
  const dayCell = e.target.closest("[data-pick-date]");
  if (dayCell) {
    currentDate = dayCell.dataset.pickDate;
    renderAll();
    document.querySelector('.tab-btn[data-tab="today"]').click();
    return;
  }
  const actEl = e.target.closest("[data-action]");
  if (!actEl) return;
  const act = actEl.dataset.action;

  if (act === "toggle-theme") {
    state.theme = state.theme === "light" ? "dark" : "light";
    saveState(state);
    applyTheme();
  } else if (act === "save-nutrition") {
    const d = ensureDay(currentDate);
    d.protein = Number(document.getElementById("proteinInput").value || 0);
    d.carbs = Number(document.getElementById("carbsInput").value || 0);
    d.weight = document.getElementById("weightInput").value;
    saveState(state);
    renderAll();
    toast("تم حفظ التغذية");
  } else if (act === "save-note") {
    ensureDay(currentDate).note = document.getElementById("noteInput").value;
    saveState(state);
    toast("تم حفظ الملاحظة");
  } else if (act === "open-backup") {
    document.getElementById("backupJson").value = JSON.stringify(state, null, 2);
    openModal("backupModal");
  } else if (act === "export-json") {
    document.getElementById("backupJson").value = JSON.stringify(state, null, 2);
    toast("تم تجهيز JSON");
  } else if (act === "import-json") {
    try {
      state = Object.assign(defaultState(), JSON.parse(document.getElementById("backupJson").value));
      saveState(state);
      renderAll();
      toast("تم الاستيراد");
    } catch (_) { toast("JSON غير صالح"); }
  } else if (act === "copy-hash-link") {
    navigator.clipboard?.writeText(location.origin + location.pathname + "#data=" + encodeURIComponent(JSON.stringify(state)));
    toast("تم نسخ الرابط");
  } else if (act === "open-report") {
    const ym = document.getElementById("monthPicker").value || currentDate.slice(0, 7);
    document.getElementById("reportFrame").srcdoc = buildMonthlyReportHTML(ym);
    openModal("reportModal");
  } else if (act === "download-report") {
    const ym = document.getElementById("monthPicker").value || currentDate.slice(0, 7);
    const blob = new Blob([buildMonthlyReportHTML(ym)], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `yazeen-report-${ym}.html`;
    a.click();
    URL.revokeObjectURL(url);
    state.reports.unshift({ ym, createdAt: new Date().toISOString().slice(0, 16).replace("T", " ") });
    saveState(state);
    renderArchive();
    toast("تم تنزيل التقرير");
  } else if (act === "copy-summary") {
    const ym = document.getElementById("monthPicker").value || currentDate.slice(0, 7);
    const count = Object.keys(state.days).filter(k => k.startsWith(ym)).length;
    navigator.clipboard?.writeText(`تقرير يزن (${ym}) — أيام مسجلة: ${count}`);
    toast("تم نسخ الملخص");
  }
});

document.addEventListener("change", (e) => {
  if (e.target.id === "datePicker") { currentDate = e.target.value || todayISO(); renderAll(); }
  else if (e.target.id === "monthPicker") { renderMonth(); }
  else if (e.target.id === "creatineCheck") { ensureDay(currentDate).creatine = e.target.checked; saveState(state); }
  else if (e.target.matches("input[data-ex-id]")) {
    ensureDay(currentDate).done[e.target.dataset.exId] = e.target.checked;
    saveState(state);
    renderAll();
  }
});

renderAll();
