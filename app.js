const STORAGE_KEY = "yazeen_fitness_v2";
const memoryStore = { raw: null };

function makeGymArtwork(title, subtitle, accent, iconPath) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="260" viewBox="0 0 420 260">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0b172a"/>
        <stop offset="100%" stop-color="#132642"/>
      </linearGradient>
    </defs>
    <rect width="420" height="260" rx="22" fill="url(#bg)"/>
    <rect x="10" y="10" width="400" height="240" rx="18" fill="none" stroke="${accent}" stroke-width="3" stroke-opacity="0.7"/>
    <circle cx="345" cy="68" r="44" fill="${accent}" fill-opacity="0.16"/>
    <g transform="translate(36,42)" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
      ${iconPath}
    </g>
    <text x="36" y="168" fill="#f8fafc" font-family="system-ui,sans-serif" font-size="25" font-weight="800">${title}</text>
    <text x="36" y="200" fill="#94a3b8" font-family="system-ui,sans-serif" font-size="15">${subtitle}</text>
    <rect x="36" y="216" width="128" height="24" rx="12" fill="${accent}" fill-opacity="0.22"/>
    <text x="100" y="233" text-anchor="middle" fill="#e2e8f0" font-family="system-ui,sans-serif" font-size="12" font-weight="700">معاينة الجهاز</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const ICONS = {
  press: '<rect x="12" y="26" width="76" height="14" rx="6"/><path d="M24 40v36M76 40v36M14 76h72"/><circle cx="50" cy="18" r="10"/>',
  pull: '<path d="M12 18h76M50 18v44M28 62h44M36 62l-8 24M64 62l8 24"/>',
  raise: '<circle cx="50" cy="20" r="10"/><path d="M50 32v34M12 46h76"/><circle cx="12" cy="46" r="8" fill="#38bdf8"/><circle cx="88" cy="46" r="8" fill="#38bdf8"/>',
  leg: '<rect x="18" y="20" width="44" height="16" rx="5"/><path d="M40 36l28 32-18 18"/><circle cx="68" cy="68" r="7"/>',
  row: '<rect x="14" y="54" width="52" height="16" rx="5"/><path d="M66 62h24M24 54V28h26"/>',
  curl: '<path d="M26 78c0-26 12-44 24-44s24 18 24 44"/><rect x="14" y="72" width="72" height="10" rx="5"/>',
  bike: '<circle cx="28" cy="68" r="18"/><circle cx="76" cy="68" r="18"/><path d="M28 68l22-32h24l2 32M44 36h14"/>',
  walk: '<circle cx="52" cy="18" r="9"/><path d="M52 28l-10 26-18 24M52 44l20 14 8 24M14 84h76"/>'
};

const WEEK_SPLITS = [
  { key: "sun", dow: 0, label: "الأحد", title: "الأحد — صدر وترايسبس", exercises: [
    { id: "chest-press-machine", name: "Chest Press Machine", machine: "جهاز ضغط الصدر", sets: "3 × 10", img: makeGymArtwork("Chest Press", "صدر وترايسبس", "#38bdf8", ICONS.press) },
    { id: "incline-dumbbell-press", name: "Incline Dumbbell Press", machine: "دمبل صدر علوي", sets: "3 × 10", img: makeGymArtwork("Incline Press", "صدر علوي بالدمبل", "#18b6b0", ICONS.press) },
    { id: "pec-deck-fly", name: "Pec Deck Fly", machine: "جهاز الفراشة للصدر", sets: "3 × 12", img: makeGymArtwork("Pec Deck Fly", "تجميع صدر", "#a78bfa", ICONS.raise) },
    { id: "triceps-cable-pushdown", name: "Triceps Cable Pushdown", machine: "كيبل ترايسبس", sets: "3 × 12", img: makeGymArtwork("Cable Pushdown", "ترايسبس بالكيبل", "#34d399", ICONS.pull) },
    { id: "overhead-dumbbell-extension", name: "Overhead Dumbbell Extension", machine: "ترايسبس خلف الرأس", sets: "2 × 12", img: makeGymArtwork("Overhead Ext", "ترايسبس بالدمبل", "#fbbf24", ICONS.curl) }
  ]},
  { key: "mon", dow: 1, label: "الاثنين", title: "الاثنين — ظهر وبايسبس", exercises: [
    { id: "lat-pulldown", name: "Lat Pulldown", machine: "سحب علوي للظهر", sets: "3 × 10", img: makeGymArtwork("Lat Pulldown", "سحب علوي", "#38bdf8", ICONS.pull) },
    { id: "seated-cable-row", name: "Seated Cable Row", machine: "تجديف أرضي للظهر", sets: "3 × 10", img: makeGymArtwork("Cable Row", "تجديف أرضي", "#18b6b0", ICONS.row) },
    { id: "chest-supported-row", name: "Chest Supported Row", machine: "تجديف مسنود الصدر", sets: "3 × 12", img: makeGymArtwork("Supported Row", "تجديف مسنود", "#a78bfa", ICONS.row) },
    { id: "dumbbell-biceps-curl", name: "Dumbbell Biceps Curl", machine: "بايسبس بالدمبل", sets: "3 × 12", img: makeGymArtwork("Biceps Curl", "بايسبس دمبل", "#34d399", ICONS.curl) },
    { id: "preacher-curl", name: "Preacher Curl", machine: "بايسبس سكوت", sets: "2 × 12", img: makeGymArtwork("Preacher Curl", "بايسبس سكوت", "#fbbf24", ICONS.curl) }
  ]},
  { key: "tue", dow: 2, label: "الثلاثاء", title: "الثلاثاء — أكتاف وأرجل", exercises: [
    { id: "shoulder-press-machine", name: "Shoulder Press Machine", machine: "جهاز ضغط الأكتاف", sets: "3 × 10", img: makeGymArtwork("Shoulder Press", "ضغط أكتاف", "#38bdf8", ICONS.press) },
    { id: "dumbbell-lateral-raise", name: "Dumbbell Lateral Raise", machine: "رفرفة جانبية للكتف", sets: "3 × 12", img: makeGymArtwork("Lateral Raise", "رفرفة جانبية", "#18b6b0", ICONS.raise) },
    { id: "leg-press", name: "Leg Press", machine: "جهاز دفش الأرجل", sets: "3 × 12", img: makeGymArtwork("Leg Press", "دفش أرجل", "#fbbf24", ICONS.leg) },
    { id: "seated-leg-curl", name: "Seated Leg Curl", machine: "أرجل خلفية جالس", sets: "3 × 12", img: makeGymArtwork("Leg Curl", "أرجل خلفية", "#a78bfa", ICONS.leg) },
    { id: "calf-raise", name: "Calf Raise", machine: "بطات الأرجل", sets: "3 × 15", img: makeGymArtwork("Calf Raise", "تمرين البطات", "#34d399", ICONS.walk) }
  ]},
  { key: "wed", dow: 3, label: "الأربعاء", title: "الأربعاء — صدر وظهر", exercises: [
    { id: "incline-chest-press", name: "Incline Chest Press", machine: "صدر علوي جهاز", sets: "3 × 10", img: makeGymArtwork("Incline Press", "صدر علوي", "#38bdf8", ICONS.press) },
    { id: "cable-fly", name: "Cable Fly", machine: "تجميع كيبل للصدر", sets: "3 × 12", img: makeGymArtwork("Cable Fly", "تجميع كيبل", "#18b6b0", ICONS.raise) },
    { id: "close-grip-lat-pulldown", name: "Close Grip Lat Pulldown", machine: "سحب علوي قبضة ضيقة", sets: "3 × 10", img: makeGymArtwork("Close Lat Pull", "سحب ضيق", "#a78bfa", ICONS.pull) },
    { id: "single-arm-dumbbell-row", name: "Single Arm Dumbbell Row", machine: "تجديف ذراع واحدة", sets: "3 × 10", img: makeGymArtwork("Single Arm Row", "تجديف دمبل", "#fbbf24", ICONS.row) }
  ]},
  { key: "thu", dow: 4, label: "الخميس", title: "الخميس — أكتاف وذراع وأرجل وبطن", exercises: [
    { id: "reverse-pec-deck", name: "Reverse Pec Deck", machine: "كتف خلفي جهاز", sets: "3 × 12", img: makeGymArtwork("Reverse Pec Deck", "كتف خلفي", "#38bdf8", ICONS.raise) },
    { id: "cable-biceps-curl", name: "Cable Biceps Curl", machine: "بايسبس كيبل", sets: "3 × 12", img: makeGymArtwork("Cable Curl", "بايسبس كيبل", "#18b6b0", ICONS.curl) },
    { id: "rope-triceps-extension", name: "Rope Triceps Extension", machine: "ترايسبس بالحبل", sets: "3 × 12", img: makeGymArtwork("Rope Extension", "ترايسبس حبل", "#a78bfa", ICONS.pull) },
    { id: "leg-extension", name: "Leg Extension", machine: "أرجل أمامية جهاز", sets: "3 × 12", img: makeGymArtwork("Leg Extension", "أرجل أمامية", "#fbbf24", ICONS.leg) },
    { id: "abdominal-crunch-machine", name: "Abdominal Crunch Machine", machine: "جهاز البطن", sets: "3 × 15", img: makeGymArtwork("Ab Crunch", "بطن جهاز", "#34d399", ICONS.pull) },
    { id: "captains-chair-knee-raise", name: "Captain's Chair Knee Raise", machine: "رفع الركبة للبطن", sets: "3 × 12", img: makeGymArtwork("Knee Raise", "رفع الركبة", "#38bdf8", ICONS.walk) }
  ]}
];

function getRestDayMessage(dateStr) {
  const dow = new Date(dateStr + "T12:00:00").getDay();
  if (dow === 5) return "الجمعة يوم راحة واستشفاء — بدون تمارين، ركّز على الأكل والبروتين والكارب والكرياتين.";
  if (dow === 6) return "السبت يوم راحة — بدون تمارين، ركّز على الأكل والبروتين والكارب والكرياتين.";
  return "";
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
    savedDaySnapshots: {},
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
state.savedDaySnapshots = state.savedDaySnapshots || {};

let currentDate = isoDate(new Date());
let currentTab = "today";
let selectedSplitKey = (getSplitByDate(currentDate) || WEEK_SPLITS[0]).key;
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
  return WEEK_SPLITS.find(s => s.dow === dow) || null;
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
  toast._t = setTimeout(() => el.classList.remove("show"), 2200);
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

function renderMacrosOnly(dayObj) {
  const { protein, carbs } = calcMacros(dayObj);
  const pGoal = Math.max(1, Number(state.proteinGoal || 150));
  const cGoal = Math.max(1, Number(state.carbsGoal || 200));
  const pPct = Math.round((protein / pGoal) * 100);
  const cPct = Math.round((carbs / cGoal) * 100);

  document.getElementById("proteinSummaryText").textContent = `${protein} / ${pGoal}g (${pPct}%)`;
  document.getElementById("carbsSummaryText").textContent = `${carbs} / ${cGoal}g (${cPct}%)`;
  document.getElementById("proteinBar").style.width = Math.min(100, pPct) + "%";
  document.getElementById("carbsBar").style.width = Math.min(100, cPct) + "%";

  document.getElementById("nutProteinLabel").textContent = `${protein} / ${pGoal}g (${pPct}%)`;
  document.getElementById("nutCarbsLabel").textContent = `${carbs} / ${cGoal}g (${cPct}%)`;
  document.getElementById("nutProteinBar").style.width = Math.min(100, pPct) + "%";
  document.getElementById("nutCarbsBar").style.width = Math.min(100, cPct) + "%";
}

function renderExerciseCards(containerId, splitObj, dayObj) {
  const box = document.getElementById(containerId);
  if (!splitObj) {
    box.innerHTML = `<div class="exercise-card"><div class="exercise-title">يوم راحة</div><div class="exercise-sub">${escapeHtmlText(getRestDayMessage(currentDate))}</div></div>`;
    return;
  }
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
          <input type="text" value="${escapeAttr(ex.sets)}" dir="ltr" readonly />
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
    b.setAttribute("data-split-pick", sp.key);
    weekBar.appendChild(b);
  });
  const activeSplit = WEEK_SPLITS.find(s => s.key === selectedSplitKey) || WEEK_SPLITS[0];
  document.getElementById("splitTitle").textContent = activeSplit.title;
  renderExerciseCards("workoutExercisesList", activeSplit, ensureDay(currentDate));
}

function renderSavedDaysModal() {
  const list = document.getElementById("savedDaysList");
  const snaps = Object.values(state.savedDaySnapshots || {}).sort((a, b) => (b.savedAt || b.date).localeCompare(a.savedAt || a.date));
  if (!snaps.length) {
    list.innerHTML = `<div class="exercise-sub">لا توجد أيام محفوظة بعد. اضغطي «💾 حفظ اليوم وتصفير البداية».</div>`;
    return;
  }
  list.innerHTML = snaps.map(s => `
    <div class="saved-day-item">
      <div>
        <strong>${escapeHtmlText(s.date)}</strong>
        <div class="exercise-sub">تمرين: ${s.trained ? "نعم" : "لا"} • كرياتين: ${s.creatine ? "نعم" : "لا"} • بروتين ${s.protein || 0}g • كارب ${s.carbs || 0}g</div>
      </div>
      <div class="actions-row">
        <button type="button" class="btn btn-teal small-btn" data-restore-snap="${escapeAttr(s.date)}">استرجاع</button>
        <button type="button" class="btn-delete small-btn" data-del-snap="${escapeAttr(s.date)}">حذف</button>
      </div>
    </div>
  `).join("");
}

function saveAndResetDay() {
  const d = ensureDay(currentDate);
  const macros = calcMacros(d);
  state.savedDaySnapshots[currentDate] = {
    date: currentDate,
    savedAt: new Date().toISOString(),
    trained: !!d.trained,
    creatine: !!d.creatine,
    protein: macros.protein,
    carbs: macros.carbs,
    meals: JSON.parse(JSON.stringify(d.meals || {})),
    note: d.note || "",
    logs: JSON.parse(JSON.stringify(d.logs || {}))
  };

  d.trained = false;
  d.creatine = false;
  d.note = "";
  d.meals = {
    breakfast: { food: "", protein: 0, carbs: 0 },
    lunch: { food: "", protein: 0, carbs: 0 },
    dinner: { food: "", protein: 0, carbs: 0 },
    snack: { food: "", protein: 0, carbs: 0 }
  };
  d.logs = {};

  saveState(state);
  renderAll();
  toast("تم حفظ اليوم وتصفير الخانات");
}

function restoreSnapshot(dateKey) {
  const snap = state.savedDaySnapshots[dateKey];
  if (!snap) return;
  currentDate = snap.date || dateKey;
  viewMonth = currentDate.slice(0, 7);
  state.days[currentDate] = {
    trained: !!snap.trained,
    creatine: !!snap.creatine,
    note: snap.note || "",
    meals: JSON.parse(JSON.stringify(snap.meals || {
      breakfast: { food: "", protein: 0, carbs: 0 },
      lunch: { food: "", protein: 0, carbs: 0 },
      dinner: { food: "", protein: 0, carbs: 0 },
      snack: { food: "", protein: 0, carbs: 0 }
    })),
    logs: JSON.parse(JSON.stringify(snap.logs || {}))
  };
  saveState(state);
  closeModal("savedDaysModal");
  renderAll();
  setTab("today");
  toast(`تم استرجاع بيانات ${currentDate}`);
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

  document.getElementById("proteinGoalInput").value = Math.max(1, Number(state.proteinGoal || 150));
  document.getElementById("carbsGoalInput").value = Math.max(1, Number(state.carbsGoal || 200));
  renderMacrosOnly(dayObj);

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
    cell.setAttribute("data-cal-date", iso);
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
  return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>تقرير يزن ${ym}</title><style>body{font-family:system-ui,sans-serif;padding:24px;background:#f8fafc;color:#0f172a}table{width:100%;border-collapse:collapse;background:#fff;font-size:13px}th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:right;word-break:break-word}th{background:#e2e8f0}.wrap{overflow-x:auto}</style></head><body><h1>تقرير متابعة يزن — ${ym}</h1><div class="wrap"><table><thead><tr><th>التاريخ</th><th>تمرين</th><th>كرياتين</th><th>بروتين</th><th>كارب</th><th>ملاحظة</th></tr></thead><tbody>${rows || "<tr><td colspan='6'>لا توجد بيانات</td></tr>"}</tbody></table></div></body></html>`;
}

function openModal(id) { document.getElementById(id).classList.add("open"); }
function closeModal(id) { document.getElementById(id).classList.remove("open"); }

document.addEventListener("input", (e) => {
  const d = ensureDay(currentDate);
  if (e.target.dataset.meal) {
    const meal = e.target.dataset.meal;
    const field = e.target.dataset.field;
    d.meals[meal] = d.meals[meal] || { food: "", protein: 0, carbs: 0 };
    d.meals[meal][field] = field === "food" ? e.target.value : Math.max(0, Number(e.target.value || 0));
    saveState(state);
    renderMacrosOnly(d);
  }
});

function handleTapTarget(target) {
  const splitPick = target.closest("[data-split-pick]");
  if (splitPick) {
    selectedSplitKey = splitPick.getAttribute("data-split-pick");
    renderWeekBar();
    return true;
  }
  const calDay = target.closest("[data-cal-date]");
  if (calDay) {
    currentDate = calDay.getAttribute("data-cal-date");
    viewMonth = currentDate.slice(0, 7);
    selectedSplitKey = (getSplitByDate(currentDate) || WEEK_SPLITS[0]).key;
    saveState(state);
    renderAll();
    toast("تم تحديد " + currentDate);
    return true;
  }
  return false;
}

let _lastTouchTs = 0;
document.addEventListener("touchend", (e) => {
  const t = e.target && e.target.closest ? e.target.closest("[data-split-pick], [data-cal-date]") : null;
  if (!t) return;
  _lastTouchTs = Date.now();
  e.preventDefault();
  handleTapTarget(t);
}, { passive: false });

document.addEventListener("click", (e) => {
  const tabBtn = e.target.closest(".tab-btn");
  if (tabBtn) { setTab(tabBtn.dataset.tab); return; }

  const closeEl = e.target.closest("[data-close]");
  if (closeEl) { closeModal(closeEl.dataset.close); return; }

  const modalBg = e.target.classList && e.target.classList.contains("modal") ? e.target : null;
  if (modalBg) { modalBg.classList.remove("open"); return; }

  const restoreBtn = e.target.closest("[data-restore-snap]");
  if (restoreBtn) { restoreSnapshot(restoreBtn.dataset.restoreSnap); return; }

  const delSnapBtn = e.target.closest("[data-del-snap]");
  if (delSnapBtn) {
    delete state.savedDaySnapshots[delSnapBtn.dataset.delSnap];
    saveState(state);
    renderSavedDaysModal();
    toast("تم حذف اللقطة");
    return;
  }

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

  const splitPick = e.target.closest("[data-split-pick]");
  if (splitPick) {
    selectedSplitKey = splitPick.dataset.splitPick;
    renderWeekBar();
    return;
  }

  const calDay = e.target.closest("[data-cal-date]");
  if (calDay) {
    currentDate = calDay.dataset.calDate;
    viewMonth = currentDate.slice(0, 7);
    selectedSplitKey = (getSplitByDate(currentDate) || WEEK_SPLITS[0]).key;
    saveState(state);
    renderAll();
    toast("تم تحديد " + currentDate);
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
  else if (id === "saveAndResetDayBtn") { saveAndResetDay(); }
  else if (id === "openSavedDaysBtn") { renderSavedDaysModal(); openModal("savedDaysModal"); }
  else if (id === "saveNutritionBtn") {
    ["breakfast", "lunch", "dinner", "snack"].forEach(meal => {
      const foodEl = document.querySelector(`[data-meal="${meal}"][data-field="food"]`);
      const pEl = document.querySelector(`[data-meal="${meal}"][data-field="protein"]`);
      const cEl = document.querySelector(`[data-meal="${meal}"][data-field="carbs"]`);
      d.meals[meal] = {
        food: foodEl ? foodEl.value : "",
        protein: Math.max(0, Number(pEl ? pEl.value : 0)),
        carbs: Math.max(0, Number(cEl ? cEl.value : 0))
      };
    });
    saveState(state);
    renderAll();
    toast("تم حفظ وتحديث البارا");
  }
  else if (id === "logDayWorkoutBtn") { d.trained = true; saveState(state); renderAll(); toast("تم تسجيل التمرين لليوم"); }
  else if (id === "goNutritionBtn") { setTab("nutrition"); }
  else if (id === "addExerciseBtn" || id === "todayAddExBtn") {
    const name = prompt("اسم التمرين الجديد:");
    if (!name) return;
    const sets = prompt("الجولات / التكرارات:", "12 x 3") || "12 x 3";
    const key = id === "todayAddExBtn" ? ((getSplitByDate(currentDate) || {}).key || selectedSplitKey) : selectedSplitKey;
    state.customSplitExercises[key] = state.customSplitExercises[key] || [];
    state.customSplitExercises[key].push({
      id: "custom-" + Date.now(),
      name,
      machine: "جهاز مخصص",
      sets,
      img: makeGymArtwork(name.slice(0, 14), "تمرين مضاف", "#38bdf8", ICONS.press)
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
    document.getElementById("backupTextarea").value = JSON.stringify({ theme: state.theme, proteinGoal: state.proteinGoal, carbsGoal: state.carbsGoal, savedDaysCount: Object.keys(state.savedDaySnapshots || {}).length, daysCount: Object.keys(state.days || {}).length, state }, null, 2);
    openModal("backupModal");
  } else if (id === "exportJsonBtn") {
    document.getElementById("backupTextarea").value = JSON.stringify({ theme: state.theme, proteinGoal: state.proteinGoal, carbsGoal: state.carbsGoal, savedDaysCount: Object.keys(state.savedDaySnapshots || {}).length, daysCount: Object.keys(state.days || {}).length, state }, null, 2);
    toast("تم تجهيز JSON");
  } else if (id === "importJsonBtn") {
    try {
      const parsedBackup = JSON.parse(document.getElementById("backupTextarea").value); const nextState = (parsedBackup && parsedBackup.state && typeof parsedBackup.state === "object") ? parsedBackup.state : parsedBackup; state = Object.assign(defaultState(), nextState);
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
    d.meals[meal][field] = field === "food" ? e.target.value : Math.max(0, Number(e.target.value || 0));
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
