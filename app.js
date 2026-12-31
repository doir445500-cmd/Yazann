const STORAGE_KEY = "yazeen_fitness_v2";
const memoryStore = { raw: null };

const WEEK_SPLITS = [
  { key: "sat", dow: 6, label: "السبت", title: "اليوم 1 — صدر وترايسبس", exercises: [
    { id: "chest-press", name: "Chest Press Machine .1", machine: "Chest Press / Cable Machine", sets: "12 x 2", img: makeImg("Chest Press", "#1d4ed8") },
    { id: "lat-pulldown", name: "Lat Pulldown .2", machine: "Lat Pulldown / Row Machine", sets: "12 x 2", img: makeImg("Lat Pulldown", "#0f766e") },
    { id: "lateral-raise", name: "Lateral Raise .3", machine: "Shoulder Press / Pec Deck", sets: "15 x 2", img: makeImg("Lateral Raise", "#7c3aed") },
    { id: "leg-curl", name: "Seated Leg Curl .4", machine: "Leg Press / Leg Curl Machine", sets: "12 x 2", img: makeImg("Leg Curl", "#b45309") }
  ]},
  { key: "sun", dow: 0, label: "الأحد", title: "اليوم 2 — ظهر وبايسبس", exercises: [
    { id: "cable-row", name: "Seated Cable Row .1", machine: "Row Machine", sets: "12 x 3", img: makeImg("Cable Row", "#0369a1") },
    { id: "bicep-curl", name: "EZ Curl .2", machine: "Cable / Dumbbell", sets: "12 x 3", img: makeImg("Bicep Curl", "#047857") }
  ]},
  { key: "mon", dow: 1, label: "الاثنين", title: "اليوم 3 — أرجل وأكتاف", exercises: [
    { id: "leg-press", name: "Leg Press .1", machine: "Leg Press Machine", sets: "12 x 3", img: makeImg("Leg Press", "#b45309") },
    { id: "shoulder-press", name: "Shoulder Press .2", machine: "Shoulder Press", sets: "10 x 3", img: makeImg("Shoulder", "#6d28d9") }
  ]},
  { key: "tue", dow: 2, label: "الثلاثاء", title: "اليوم 4 — كارديو وبطن", exercises: [
    { id: "bike", name: "Stationary Bike .1", machine: "Stationary Bike", sets: "min easy 10", img: makeImg("Bike", "#0f766e") },
    { id: "crunch", name: "Cable Crunch .2", machine: "Cable Machine", sets: "15 x 3", img: makeImg("Crunch", "#1d4ed8") }
  ]},
  { key: "wed", dow: 3, label: "الأربعاء", title: "اليوم 5 — جسم علوي وأرجل وبطن", exercises: [
    { id: "incline-press", name: "Incline Chest Press .1", machine: "Chest Press / Cable Machine", sets: "10 x 3", img: makeImg("Incline", "#1d4ed8") },
    { id: "bike-wed", name: "Stationary Bike .2", machine: "Stationary Bike", sets: "min easy 10", img: makeImg("Bike", "#0f766e") }
  ]},
  { key: "thu", dow: 4, label: "الخميس", title: "اليوم 6 — متابعة وتحمل", exercises: [
    { id: "treadmill", name: "Incline Walk .1", machine: "Treadmill", sets: "25 min", img: makeImg("Walk", "#0369a1") }
  ]},
  { key: "fri", dow: 5, label: "الجمعة", title: "اليوم 7 — استشفاء وساونا", exercises: [
    { id: "mobility", name: "Mobility & Sauna .1", machine: "Recovery", sets: "20 min", img: makeImg("Recovery", "#334155") }
  ]}
];

function makeImg(label, color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" rx="18" fill="${color}" fill-opacity="0.28"/><rect x="14" y="14" width="292" height="172" rx="14" fill="#0b1524" stroke="${color}" stroke-width="3"/><text x="160" y="95" text-anchor="middle" fill="#f8fafc" font-family="sans-serif" font-size="24" font-weight="700">${label}</text><text x="160" y="132" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="15">اضغط للصورة الكاملة</text></svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function isoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function defaultState() {
  return {
    theme: "dark",
    proteinGoal: 150,
    carbsGoal: 200,
    rules: [
      "الالتزام بالماء 3 لتر يومياً",
      "النوم 7-8 ساعات قدر الإمكان"
    ],
    days: {},
    customSplitExercises: {},
    deletedSplitIds: {}
  };
}

function loadState() {
  try {
    const hash = location.hash || "";
    if (hash.startsWith("#snap=")) {
      const parsed = JSON.parse(decodeURIComponent(hash.slice(6)));
      if (parsed && typeof parsed === "object") {
        saveState(parsed);
        return parsed;
      }
    }
  } catch (_) {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return Object.assign(defaultState(), JSON.parse(raw));
  } catch (_) {}
  if (memoryStore.raw) return Object.assign(defaultState(), JSON.parse(memoryStore.raw));
  return defaultState();
}

function saveState(next) {
  const raw = JSON.stringify(next);
  memoryStore.raw = raw;
  try { localStorage.setItem(STORAGE_KEY, raw); } catch (_) {}
}

let state = loadState();
state.deletedSplitIds = state.deletedSplitIds || {};
state.customSplitExercises = state.customSplitExercises || {};

let currentDate = isoDate(new Date());
let currentTab = "today";
let selectedSplitKey = "sat";
let viewMonth = currentDate.slice(0, 7);

function ensureDay(dateStr) {
  if (!state.days[dateStr]) {
    state.days[dateStr] = {
      trained: false,
      creatine: false,
      note: "",
      meals: {
        breakfast: { food: "", protein: 0, carbs: 0 },
        lunch: { food: "", protein: 0, carbs: 0 },
        dinner: { food: "", protein: 0, carbs: 0 },
        snack: { food: "", protein: 0, carbs: 0 }
      },
      logs: {}
    };
  }
  return state.days[dateStr];
}

function getSplitByDate(dateStr) {
  const dow = new Date(dateStr + "T12:00:00").getDay();
  return WEEK_SPLITS.find(s => s.dow === dow) || WEEK_SPLITS[0];
}

function getSplitExercises(splitKey) {
  const base = (WEEK_SPLITS.find(s => s.key === splitKey) || WEEK_SPLITS[0]).exercises;
  const deleted = new Set(state.deletedSplitIds[splitKey] || []);
  const extra = state.customSplitExercises[splitKey] || [];
  return [...base.filter(x => !deleted.has(x.id)), ...extra.filter(x => !deleted.has(x.id))];
}

function calcMacros(dayObj) {
  let protein = 0;
  let carbs = 0;
  Object.values(dayObj.meals || {}).forEach(m => {
    protein += Number(m.protein || 0);
    carbs += Number(m.carbs || 0);
  });
  return { protein, carbs };
}

function toast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove("show"), 2000);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", state.theme === "light" ? "light" : "dark");
  document.getElementById("themeBtn").textContent = state.theme === "light" ? "☀️ المظهر" : "🌙 المظهر";
}

function setTab(tabName) {
  currentTab = tabName;
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tabName));
  document.querySelectorAll(".tab-panel").forEach(p => p.classList.toggle("active", p.id === "tab-" + tabName));
  const labels = { today: "اليوم", workouts: "التمارين", nutrition: "التغذية", month: "الشهر", notes: "ملاحظة" };
  document.getElementById("sectionBadge").textContent = "القسم: " + (labels[tabName] || "اليوم");
}

function escapeAttr(v) {
  return String(v || "").replace(/"/g, "&quot;");
}

function escapeHtmlText(str) {
  return String(str).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function renderExerciseCards(containerId, splitObj, dayObj) {
  const box = document.getElementById(containerId);
  const items = getSplitExercises(splitObj.key);
  box.innerHTML = "";
  if (!items.length) {
    box.innerHTML = `<div class="exercise-sub">لا توجد تمارين في هذا اليوم. اضغطي «+ إضافة تمرين».</div>`;
    return;
  }
  items.forEach(ex => {
    const log = dayObj.logs[ex.id] || { weight: "", reps: "", note: "" };
    const card = document.createElement("div");
    card.className = "exercise-card";
    card.innerHTML = `
      <div class="exercise-top">
        <div class="exercise-meta">
          <img src="${ex.img}" alt="${escapeAttr(ex.name)}" class="exercise-thumb" data-img-title="${escapeAttr(ex.name)}" />
          <div>
            <div class="exercise-title">${escapeHtmlText(ex.name)}</div>
            <div class="exercise-sub">${escapeHtmlText(ex.machine)} (اضغط للصورة الكاملة)</div>
          </div>
        </div>
        <button type="button" class="btn-delete" data-del-ex="${escapeAttr(ex.id)}" data-split="${escapeAttr(splitObj.key)}">حذف</button>
      </div>
      <div class="exercise-inputs">
        <label class="mini-field">
          <span>الجولات</span>
          <input type="text" value="${escapeAttr(ex.sets)}" readonly />
        </label>
        <label class="mini-field">
          <span>الوزن (kg)</span>
          <input type="text" data-ex-log="${escapeAttr(ex.id)}" data-field="weight" value="${escapeAttr(log.weight)}" placeholder="" />
        </label>
        <label class="mini-field">
          <span>التكرارات</span>
          <input type="text" data-ex-log="${escapeAttr(ex.id)}" data-field="reps" value="${escapeAttr(log.reps)}" placeholder="" />
        </label>
        <label class="mini-field span-2">
          <span>ملاحظة</span>
          <input type="text" data-ex-log="${escapeAttr(ex.id)}" data-field="note" value="${escapeAttr(log.note)}" placeholder="" />
        </label>
      </div>
    `;
    box.appendChild(card);
  });
}

function renderWeekBar() {
  const weekBar = document.getElementById("weekDaysBar");
  weekBar.innerHTML = "";
  WEEK_SPLITS.forEach(sp => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "day-pill" + (sp.key === selectedSplitKey ? " active" : "");
    b.textContent = sp.label;
    b.dataset.splitPick = sp.key;
    weekBar.appendChild(b);
  });
  const activeSplit = WEEK_SPLITS.find(s => s.key === selectedSplitKey) || WEEK_SPLITS[0];
  document.getElementById("splitTitle").textContent = activeSplit.title;
  renderExerciseCards("workoutExercisesList", activeSplit, ensureDay(currentDate));
}

function renderAll() {
  applyTheme();
  const dayObj = ensureDay(currentDate);
  const splitForDay = getSplitByDate(currentDate);

  document.getElementById("datePicker").value = currentDate;

  const trainedBtn = document.getElementById("trainedToggle");
  trainedBtn.textContent = dayObj.trained ? "نعم" : "لا";
  trainedBtn.classList.toggle("on", !!dayObj.trained);

  const creatBtn = document.getElementById("creatineToggle");
  creatBtn.textContent = dayObj.creatine ? "نعم" : "لا";
  creatBtn.classList.toggle("on", !!dayObj.creatine);

  const { protein, carbs } = calcMacros(dayObj);
  const pGoal = Math.max(1, Number(state.proteinGoal || 150));
  const cGoal = Math.max(1, Number(state.carbsGoal || 200));
  const pPct = Math.round((protein / pGoal) * 100);
  const cPct = Math.round((carbs / cGoal) * 100);

  document.getElementById("proteinSummaryText").textContent = `${protein} / ${pGoal}g (${pPct}%)`;
  document.getElementById("carbsSummaryText").textContent = `${carbs} / ${cGoal}g (${cPct}%)`;
  document.getElementById("proteinBar").style.width = Math.min(100, pPct) + "%";
  document.getElementById("carbsBar").style.width = Math.min(100, cPct) + "%";

  document.getElementById("proteinGoalInput").value = pGoal;
  document.getElementById("carbsGoalInput").value = cGoal;
  document.getElementById("nutProteinLabel").textContent = `${protein} / ${pGoal}g (${pPct}%)`;
  document.getElementById("nutCarbsLabel").textContent = `${carbs} / ${cGoal}g (${cPct}%)`;
  document.getElementById("nutProteinBar").style.width = Math.min(100, pPct) + "%";
  document.getElementById("nutCarbsBar").style.width = Math.min(100, cPct) + "%";

  ["breakfast", "lunch", "dinner", "snack"].forEach(meal => {
    const mObj = dayObj.meals[meal] || { food: "", protein: 0, carbs: 0 };
    const foodEl = document.querySelector(`[data-meal="${meal}"][data-field="food"]`);
    const pEl = document.querySelector(`[data-meal="${meal}"][data-field="protein"]`);
    const cEl = document.querySelector(`[data-meal="${meal}"][data-field="carbs"]`);
    if (foodEl) foodEl.value = mObj.food || "";
    if (pEl) pEl.value = mObj.protein || 0;
    if (cEl) cEl.value = mObj.carbs || 0;
  });

  renderExerciseCards("todayExercisesList", splitForDay, dayObj);
  renderWeekBar();

  document.getElementById("dayNoteInput").value = dayObj.note || "";
  renderRules();
  renderMonthAndStats();
}

function renderRules() {
  const list = document.getElementById("rulesList");
  list.innerHTML = "";
  (state.rules || []).forEach((rule, idx) => {
    const row = document.createElement("div");
    row.className = "rule-item";
    row.innerHTML = `<span>${idx + 1}. ${escapeHtmlText(rule)}</span><button type="button" class="btn-delete" data-del-rule="${idx}">حذف</button>`;
    list.appendChild(row);
  });
}

function renderMonthAndStats() {
  const [y, m] = viewMonth.split("-").map(Number);
  const arMonths = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
  document.getElementById("monthHeading").textContent = `${arMonths[m - 1] || ""} ${y}`;

  const daysInMonth = new Date(y, m, 0).getDate();
  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  let trainCount = 0;
  let creatineCount = 0;
  const pGoal = Math.max(1, Number(state.proteinGoal || 150));

  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${viewMonth}-${String(d).padStart(2, "0")}`;
    const rec = state.days[iso];
    const isTrained = !!(rec && rec.trained);
    const isCreatine = !!(rec && rec.creatine);
    const macros = rec ? calcMacros(rec) : { protein: 0, carbs: 0 };
    const pDone = macros.protein >= pGoal;

    if (isTrained) trainCount++;
    if (isCreatine) creatineCount++;

    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "cal-day" +
      (isTrained ? " trained" : "") +
      (isCreatine ? " creatine" : "") +
      (pDone ? " protein-ok" : "") +
      (iso === currentDate ? " selected" : "");
    cell.dataset.calDate = iso;
    cell.textContent = String(d);
    grid.appendChild(cell);
  }

  const tPct = Math.round((trainCount / daysInMonth) * 100);
  const cPct = Math.round((creatineCount / daysInMonth) * 100);
  document.getElementById("statTrainDays").textContent = `${trainCount} / ${daysInMonth} (${tPct}%)`;
  document.getElementById("statCreatineDays").textContent = `${creatineCount} / ${daysInMonth} (${cPct}%)`;

  const monthsWithData = Array.from(new Set(Object.keys(state.days).map(k => k.slice(0, 7)))).sort().reverse();
  const archiveBox = document.getElementById("archiveList");
  if (!monthsWithData.length) {
    archiveBox.innerHTML = `<div class="exercise-sub">لا توجد شهور محفوظة بعد.</div>`;
  } else {
    archiveBox.innerHTML = monthsWithData.map(ym => `
      <div class="archive-item">
        <div><strong>${ym}</strong> • بيانات مسجلة</div>
        <button type="button" class="btn btn-dark small-btn" data-open-ym="${ym}">تنزيل تقرير HTML</button>
      </div>
    `).join("");
  }
}

function buildReportHTML(ym) {
  const keys = Object.keys(state.days).filter(k => k.startsWith(ym)).sort();
  const rows = keys.map(k => {
    const rec = state.days[k];
    const m = calcMacros(rec);
    return `<tr><td>${k}</td><td>${rec.trained ? "نعم" : "لا"}</td><td>${rec.creatine ? "نعم" : "لا"}</td><td>${m.protein}g</td><td>${m.carbs}g</td><td>${escapeHtmlText(rec.note || "")}</td></tr>`;
  }).join("");
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>تقرير يزن ${ym}</title><style>body{font-family:system-ui,sans-serif;padding:24px;background:#f8fafc;color:#0f172a}table{width:100%;border-collapse:collapse;background:#fff}th,td{border:1px solid #cbd5e1;padding:8px;text-align:right}th{background:#e2e8f0}</style></head><body><h1>تقرير متابعة يزن — ${ym}</h1><table><thead><tr><th>التاريخ</th><th>تمرين</th><th>كرياتين</th><th>بروتين</th><th>كارب</th><th>ملاحظة</th></tr></thead><tbody>${rows || "<tr><td colspan='6'>لا توجد بيانات</td></tr>"}</tbody></table></body></html>`;
}

function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest(".tab-btn");
  if (tabBtn) { setTab(tabBtn.dataset.tab); return; }

  const closeEl = e.target.closest("[data-close]");
  if (closeEl) { closeModal(closeEl.dataset.close); return; }

  const modalBg = e.target.classList && e.target.classList.contains("modal") ? e.target : null;
  if (modalBg) { modalBg.classList.remove("open"); return; }

  const thumb = e.target.closest(".exercise-thumb");
  if (thumb) {
    document.getElementById("lightboxTitle").textContent = thumb.dataset.imgTitle || "صورة الجهاز";
    document.getElementById("lightboxImg").src = thumb.src;
    openModal("lightboxModal");
    return;
  }

  const jumpBtn = e.target.closest("[data-jump]");
  if (jumpBtn) {
    const base = new Date(currentDate + "T12:00:00");
    if (jumpBtn.dataset.jump === "prev") base.setDate(base.getDate() - 1);
    else if (jumpBtn.dataset.jump === "next") base.setDate(base.getDate() + 1);
    else base = new Date();
    currentDate = isoDate(base);
    viewMonth = currentDate.slice(0, 7);
    saveState(state);
    renderAll();
    return;
  }

  const splitPick = e.target.closest("[data-splitPick]");
  if (splitPick) {
    selectedSplitKey = splitPick.dataset.splitPick;
    renderWeekBar();
    return;
  }

  const calDay = e.target.closest("[data-calDate]");
  if (calDay) {
    currentDate = calDay.dataset.calDate;
    viewMonth = currentDate.slice(0, 7);
    saveState(state);
    renderAll();
    setTab("today");
    return;
  }

  const delEx = e.target.closest("[data-del-ex]");
  if (delEx) {
    const spKey = delEx.dataset.split;
    const exId = delEx.dataset.delEx;
    state.customSplitExercises[spKey] = (state.customSplitExercises[spKey] || []).filter(x => x.id !== exId);
    state.deletedSplitIds[spKey] = Array.from(new Set([...(state.deletedSplitIds[spKey] || []), exId]));
    saveState(state);
    renderAll();
    toast("تم حذف التمرين");
    return;
  }

  const delRule = e.target.closest("[data-del-rule]");
  if (delRule) {
    state.rules.splice(Number(delRule.dataset.delRule), 1);
    saveState(state);
    renderRules();
    return;
  }

  const addP = e.target.closest("[data-add-protein]");
  if (addP) {
    const d = ensureDay(currentDate);
    d.meals.snack.protein = Number(d.meals.snack.protein || 0) + Number(addP.dataset.addProtein);
    saveState(state);
    renderAll();
    toast(`تمت إضافة +${addP.dataset.addProtein}g بروتين`);
    return;
  }

  const openYm = e.target.closest("[data-open-ym]");
  if (openYm) {
    const ym = openYm.dataset.openYm;
    const blob = new Blob([buildReportHTML(ym)], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `yazeen-report-${ym}.html`;
    a.click();
    toast(`تم تنزيل تقرير ${ym}`);
    return;
  }

  const id = e.target.id;
  const d = ensureDay(currentDate);
  if (id === "trainedToggle") { d.trained = !d.trained; saveState(state); renderAll(); }
  else if (id === "creatineToggle") { d.creatine = !d.creatine; saveState(state); renderAll(); }
  else if (id === "logDayWorkoutBtn") { d.trained = true; saveState(state); renderAll(); toast("تم تسجيل التمرين لليوم"); }
  else if (id === "goNutritionBtn") { setTab("nutrition"); }
  else if (id === "addExerciseBtn" || id === "todayAddExBtn") {
    const name = prompt("اسم التمرين الجديد:");
    if (!name) return;
    const sets = prompt("الجولات / التكرارات:", "12 x 3") || "12 x 3";
    const key = id === "todayAddExBtn" ? getSplitByDate(currentDate).key : selectedSplitKey;
    state.customSplitExercises[key] = state.customSplitExercises[key] || [];
    state.customSplitExercises[key].push({
      id: "custom-" + Date.now(),
      name,
      machine: "جهاز مخصص",
      sets,
      img: makeImg(name.slice(0, 12), "#0284c7")
    });
    saveState(state);
    renderAll();
    toast("تمت إضافة التمرين");
  } else if (id === "saveNoteBtn") {
    d.note = document.getElementById("dayNoteInput").value;
    saveState(state);
    toast("تم حفظ الملاحظة");
  } else if (id === "addRuleBtn") {
    const inp = document.getElementById("newRuleInput");
    const val = inp.value.trim();
    if (!val) return;
    state.rules.push(val);
    inp.value = "";
    saveState(state);
    renderRules();
  } else if (id === "themeBtn") {
    state.theme = state.theme === "light" ? "dark" : "light";
    saveState(state);
    applyTheme();
  } else if (id === "openBackupBtn") {
    document.getElementById("backupTextarea").value = JSON.stringify(state, null, 2);
    openModal("backupModal");
  } else if (id === "exportJsonBtn") {
    document.getElementById("backupTextarea").value = JSON.stringify(state, null, 2);
    toast("تم تجهيز JSON");
  } else if (id === "importJsonBtn") {
    try {
      state = Object.assign(defaultState(), JSON.parse(document.getElementById("backupTextarea").value));
      saveState(state);
      renderAll();
      toast("تم الاستيراد");
    } catch (_) { toast("JSON غير صالح"); }
  } else if (id === "copySnapshotUrlBtn") {
    const url = location.origin + location.pathname + "#snap=" + encodeURIComponent(JSON.stringify(state));
    navigator.clipboard?.writeText(url);
    toast("تم نسخ رابط اللقطة");
  } else if (id === "openReportBtn" || id === "bannerReportBtn" || id === "monthReportBtn") {
    document.getElementById("reportFrame").srcdoc = buildReportHTML(viewMonth);
    openModal("reportModal");
  } else if (id === "downloadHtmlReportBtn") {
    const blob = new Blob([buildReportHTML(viewMonth)], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `yazeen-report-${viewMonth}.html`;
    a.click();
    toast("تم تنزيل تقرير HTML");
  } else if (id === "copyReportSummaryBtn" || id === "copyTextSummaryBtn") {
    const txt = `تقرير يزن (${viewMonth}) — ${document.getElementById("statTrainDays").textContent} | ${document.getElementById("statCreatineDays").textContent}`;
    navigator.clipboard?.writeText(txt);
    toast("تم نسخ الملخص");
  } else if (id === "printPdfBtn") {
    const w = window.open("", "_blank");
    if (w) { w.document.write(buildReportHTML(viewMonth)); w.document.close(); w.print(); }
  } else if (id === "prevMonthBtn" || id === "nextMonthBtn" || id === "thisMonthBtn") {
    if (id === "thisMonthBtn") {
      viewMonth = isoDate(new Date()).slice(0, 7);
    } else {
      const [y, m] = viewMonth.split("-").map(Number);
      const dt = new Date(y, m - 1 + (id === "nextMonthBtn" ? 1 : -1), 1);
      viewMonth = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    }
    renderMonthAndStats();
  }
});

document.addEventListener("change", (e) => {
  const d = ensureDay(currentDate);
  if (e.target.id === "datePicker") {
    currentDate = e.target.value || isoDate(new Date());
    viewMonth = currentDate.slice(0, 7);
    saveState(state);
    renderAll();
  } else if (e.target.id === "proteinGoalInput") {
    state.proteinGoal = Math.max(1, Number(e.target.value || 150));
    saveState(state);
    renderAll();
  } else if (e.target.id === "carbsGoalInput") {
    state.carbsGoal = Math.max(1, Number(e.target.value || 200));
    saveState(state);
    renderAll();
  } else if (e.target.dataset.meal) {
    const meal = e.target.dataset.meal;
    const field = e.target.dataset.field;
    d.meals[meal] = d.meals[meal] || { food: "", protein: 0, carbs: 0 };
    d.meals[meal][field] = field === "food" ? e.target.value : Number(e.target.value || 0);
    saveState(state);
    renderAll();
  } else if (e.target.dataset.exLog) {
    const exId = e.target.dataset.exLog;
    const field = e.target.dataset.field;
    d.logs[exId] = d.logs[exId] || { weight: "", reps: "", note: "" };
    d.logs[exId][field] = e.target.value;
    saveState(state);
  }
});

renderAll();
