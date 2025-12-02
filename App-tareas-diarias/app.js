// ============================================
// 🧭 NAVEGACIÓN ENTRE PANTALLAS
// ============================================

// Pantallas
const screenHome = document.getElementById("screen-home");
const screenOrar = document.getElementById("screen-orar");
const screenGym = document.getElementById("screen-gym");

// Botones que abren calendarios (en el Home)
const btnOpenOrar = document.querySelector(".js-open-orar");
const btnOpenGym = document.querySelector(".js-open-gym");

// Botones "Volver" (en ORAR y GYM)
const backButtons = document.querySelectorAll(".js-back-home");

// Función que muestra una pantalla y oculta las otras
function showScreen(target) {
  screenHome.classList.remove("screen--active");
  screenOrar.classList.remove("screen--active");
  screenGym.classList.remove("screen--active");

  if (target === "home") {
    screenHome.classList.add("screen--active");
  } else if (target === "orar") {
    screenOrar.classList.add("screen--active");
  } else if (target === "gym") {
    screenGym.classList.add("screen--active");
  }
}

// Eventos de navegación
btnOpenOrar.addEventListener("click", () => showScreen("orar"));
btnOpenGym.addEventListener("click", () => showScreen("gym"));

backButtons.forEach((btn) => {
  btn.addEventListener("click", () => showScreen("home"));
});

// ============================================
// 📅 LÓGICA DE HÁBITOS Y CALENDARIOS
// ============================================
//
// Estado de cada día:
// 0 = pendiente (gris)
// 1 = completado (azul)
// 2 = perdido (naranja)

// Fecha actual del sistema
const now = new Date();
const currentYear = now.getFullYear();
const currentMonth = now.getMonth() + 1; // 1-12
const todayDay = now.getDate(); // 1-31

// Construye una clave única para localStorage
function buildStorageKey(habitId) {
  return `stephy_${habitId}_${currentYear}_${currentMonth}`;
}

// Config para ORAR y GYM
const habitConfigs = {
  orar: {
    id: "orar",
    storageKey: buildStorageKey("orar"),
    totalDays: 31,
    gridSelector: "#screen-orar .calendar-grid",
    barSelector: "#screen-orar .calendar-bar-fill",
    summaryPieSelector: "#screen-orar .summary-pie span",
    summaryPieBgSelector: "#screen-orar .summary-pie",
    summaryValueSelector: "#screen-orar .summary-value",
  },
  gym: {
    id: "gym",
    storageKey: buildStorageKey("gym"),
    totalDays: 31,
    gridSelector: "#screen-gym .calendar-grid",
    barSelector: "#screen-gym .calendar-bar-fill",
    summaryPieSelector: "#screen-gym .summary-pie span",
    summaryPieBgSelector: "#screen-gym .summary-pie",
    summaryValueSelector: "#screen-gym .summary-value",
  },
};

// ============================================
// 🔄 CARGAR ESTADO
// ============================================
function loadHabitState(config) {
  const saved = localStorage.getItem(config.storageKey);

  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length === config.totalDays) {
        return parsed;
      }
    } catch (e) {}
  }

  return new Array(config.totalDays).fill(0); // todo gris
}

// ============================================
// 💾 GUARDAR ESTADO
// ============================================
function saveHabitState(config, state) {
  localStorage.setItem(config.storageKey, JSON.stringify(state));
}

// ============================================
// 🔥 APLICAR DÍAS PERDIDOS
// ============================================
//
// Regla:
// Si un día es < hoy y sigue gris → se vuelve naranja (perdido)

function applyMissedDaysRule(config, state) {
  for (let i = 0; i < config.totalDays; i++) {
    const dayNumber = i + 1;
    if (dayNumber < todayDay && state[i] === 0) {
      state[i] = 2; // perdido
    }
  }
}

// ============================================
// 🎨 RENDERIZAR ESTADO DEL HÁBITO
// ============================================
function renderHabit(config, state) {
  const grid = document.querySelector(config.gridSelector);
  if (!grid) return;

  const buttons = Array.from(grid.querySelectorAll(".day-btn"));
  const totalDays = Math.min(config.totalDays, buttons.length);

  let completedCount = 0;
  let missedCount = 0;

  const isGym = config.id === "gym";

  for (let i = 0; i < totalDays; i++) {
    const btn = buttons[i];
    const dayNumber = i + 1;
    const value = state[i];

    // Limpiar clases previas
    btn.classList.remove(
      "day-btn--done",
      "day-btn--today",
      "day-btn--missed",
      "day-btn--done-dark",
      "day-btn--today-dark",
      "day-btn--missed-dark"
    );

    // ============ Azul = completado ============
    if (value === 1) {
      if (isGym) btn.classList.add("day-btn--done-dark");
      else btn.classList.add("day-btn--done");
      completedCount++;
    }

    // ============ Naranja = perdido ============
    else if (value === 2) {
      if (isGym) btn.classList.add("day-btn--missed-dark");
      else btn.classList.add("day-btn--missed");
      missedCount++;
    }

    // ============ Gris ============
    else {
      const isToday = dayNumber === todayDay;
      if (isToday) {
        if (isGym) btn.classList.add("day-btn--today-dark");
        else btn.classList.add("day-btn--today");
      }
    }
  }

  // Calcular % completado
  const percentCompleted = Math.round((completedCount / totalDays) * 100);

  // Actualizar barra
  const barFill = document.querySelector(config.barSelector);
  if (barFill) barFill.style.width = `${percentCompleted}%`;

  // Actualizar número del resumen y torta
  const pieSpan = document.querySelector(config.summaryPieSelector);
  if (pieSpan) pieSpan.textContent = `${percentCompleted}%`;

  const summaryValue = document.querySelector(config.summaryValueSelector);
  if (summaryValue) summaryValue.textContent = `${percentCompleted}%`;

  const pieBg = document.querySelector(config.summaryPieBgSelector);
  if (pieBg) {
    const mainColor = isGym ? "#f97316" : "#2563eb";
    const softColor = isGym ? "#fed7aa" : "#93c5fd";

    pieBg.style.background = `conic-gradient(${mainColor} 0 ${percentCompleted}%, ${softColor} ${percentCompleted}% 100%)`;
  }
}

// ============================================
// 👆 HANDLERS DE CLIC EN LOS BOTONES DE DÍAS
// ============================================
//
// Reglas:
// - Solo día ≤ hoy puede tocarse.
// - No se puede tocar un día perdido (naranja).
// - Si toca un día válido:
//     0 (gris) -> 1 (azul)
//     1 (azul) -> 0 (gris)

function attachDayClickHandlers(config, state) {
  const grid = document.querySelector(config.gridSelector);
  if (!grid) return;

  const buttons = Array.from(grid.querySelectorAll(".day-btn"));
  const totalDays = Math.min(config.totalDays, buttons.length);

  buttons.forEach((btn, index) => {
    const dayNumber = index + 1;

    btn.addEventListener("click", () => {
      // 1) Días futuros NO reaccionan
      if (dayNumber > todayDay) return;

      const currentValue = state[index];

      // 2) Días perdidos (naranja) NO reaccionan
      if (currentValue === 2) return;

      // 3) Si es ≤ hoy y NO es perdido → toggle
      if (currentValue === 0) {
        state[index] = 1; // gris → azul
      } else if (currentValue === 1) {
        state[index] = 0; // azul → gris
      }

      saveHabitState(config, state);
      renderHabit(config, state);
    });
  });
}

// ============================================
// 🚀 INICIALIZAR LOS DOS HÁBITOS COMPLETOS
// ============================================
function initHabit(config) {
  const state = loadHabitState(config);
  applyMissedDaysRule(config, state);
  saveHabitState(config, state);
  renderHabit(config, state);
  attachDayClickHandlers(config, state);
}

initHabit(habitConfigs.orar);
initHabit(habitConfigs.gym);

console.log("🔥 Lógica completa cargada.");
