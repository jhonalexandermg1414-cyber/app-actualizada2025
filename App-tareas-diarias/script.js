// ---------- CONFIG ----------
const PRAYER_CURRENT_DAY = 5;
const GYM_CURRENT_DAY = 5;

const prayerState = { completedDays: new Set(), currentDay: null };
const gymState = { completedDays: new Set(), currentDay: null };

// ---------- TAB SWITCH ----------
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const tab = btn.dataset.tab;
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.getElementById(`view-${tab}`).classList.add("active");
  });
});

// ---------- ORACIÓN ----------
const prayerDaysData = {
  1: { title: "Día 1 — Confianza", verse: "Éxodo 14:13", body: "Dios abre camino." },
  2: { title: "Día 2 — Avanzar", verse: "Éxodo 14:15", body: "Seguí caminando." },
  3: { title: "Día 3 — Milagros", verse: "Éxodo 14:21", body: "El mar se abre." },
  4: { title: "Día 4 — Proteger", verse: "Éxodo 14:27", body: "Dios te cuida." },
  5: { title: "Día 5 — Dios pelea por vos", verse: "Éxodo 14:14", body: "Él pelea tus batallas." }
};

const prayerGrid = document.getElementById("prayer-days-grid");

function renderPrayerDays() {
  prayerGrid.innerHTML = "";
  for (let day = 1; day <= 7; day++) {
    const btn = document.createElement("div");
    btn.className = "day-btn";
    btn.textContent = day;

    if (prayerState.completedDays.has(day)) btn.classList.add("day-completed");
    else if (day === PRAYER_CURRENT_DAY) btn.classList.add("day-current");
    else if (day > PRAYER_CURRENT_DAY) btn.classList.add("day-future");

    btn.onclick = () => openPrayerDay(day);
    prayerGrid.appendChild(btn);
  }
}

function openPrayerDay(day) {
  if (day > PRAYER_CURRENT_DAY) return alert("Aún no disponible.");

  const data = prayerDaysData[day];
  prayerState.currentDay = day;

  document.getElementById("prayer-title").textContent = data.title;
  document.getElementById("prayer-verse").textContent = data.verse;
  document.getElementById("prayer-body").textContent = data.body;
  document.getElementById("prayer-complete-btn").disabled = false;
}

document.getElementById("prayer-complete-btn").onclick = () => {
  prayerState.completedDays.add(prayerState.currentDay);
  document.getElementById("prayer-status").textContent = "✔️ Día completado";
  renderPrayerDays();
};

// ---------- GYM ----------
const gymDaysData = {
  1: { title: "Día 1 · Cola", meta: "Glúteos", body: "Sentadillas + puente" },
  2: { title: "Día 2 · Brazos", meta: "Bíceps", body: "Flexiones + fondos" },
  3: { title: "Día 3 · Piernas", meta: "Piernas", body: "Sentadillas abiertas" },
  4: { title: "Día 4 · Cintura", meta: "Core", body: "Abdominales" },
  5: { title: "Día 5 · Full day", meta: "Todo", body: "Circuito suave" }
};

const gymGrid = document.getElementById("gym-days-grid");

function renderGymDays() {
  gymGrid.innerHTML = "";
  for (let day = 1; day <= 7; day++) {
    const btn = document.createElement("div");
    btn.className = "day-btn";
    btn.textContent = day;

    if (gymState.completedDays.has(day)) btn.classList.add("day-completed");
    else if (day === GYM_CURRENT_DAY) btn.classList.add("day-current");
    else if (day > GYM_CURRENT_DAY) btn.classList.add("day-future");

    btn.onclick = () => openGymDay(day);
    gymGrid.appendChild(btn);
  }
}

function openGymDay(day) {
  if (day > GYM_CURRENT_DAY) return alert("Aún no disponible.");

  const data = gymDaysData[day];
  gymState.currentDay = day;

  document.getElementById("gym-title").textContent = data.title;
  document.getElementById("gym-meta").textContent = data.meta;
  document.getElementById("gym-body").textContent = data.body;
  document.getElementById("gym-complete-btn").disabled = false;
}

document.getElementById("gym-complete-btn").onclick = () => {
  gymState.completedDays.add(gymState.currentDay);
  document.getElementById("gym-status").textContent = "✔️ Rutina completada";
  renderGymDays();
};

// ---------- FINANZAS ----------
const budgetInput = document.getElementById("budget-input");
const inputs = [
  document.getElementById("services-input"),
  document.getElementById("dreams-input"),
  document.getElementById("debts-input"),
  document.getElementById("stephy-input")
];

function lockInputs(lock) {
  inputs.forEach(inp => {
    if (lock) inp.classList.add("cat-locked");
    else inp.classList.remove("cat-locked");
  });
}

budgetInput.oninput = () => {
  if (budgetInput.value > 0) {
    lockInputs(false);
    document.getElementById("budget-warning").style.display = "none";
  } else {
    lockInputs(true);
  }
};

inputs.forEach(inp => {
  inp.onfocus = () => {
    if (budgetInput.value <= 0) {
      document.getElementById("budget-warning").style.display = "block";
      alert("Primero agrega el presupuesto.");
    }
  };
});

// CAT EMOJI
function updateCat() {
  const budget = Number(budgetInput.value);
  const used = inputs.reduce((a, b) => a + Number(b.value || 0), 0);

  if (!budget) return;

  const percent = Math.round((used / budget) * 100);
  document.getElementById("finance-percent").textContent = percent + "%";

  if (percent < 50) {
    document.getElementById("cat-emoji").textContent = "💃";
  } else if (percent < 80) {
    document.getElementById("cat-emoji").textContent = "🙂";
  } else if (percent < 100) {
    document.getElementById("cat-emoji").textContent = "😟";
  } else {
    document.getElementById("cat-emoji").textContent = "😿";
  }
}

inputs.forEach(inp => inp.oninput = updateCat);

// INIT
renderPrayerDays();
renderGymDays();
