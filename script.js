/* =====================================================================
   ✏️  CONFIGURACIÓN — EDITA AQUÍ TODOS LOS TEXTOS
   ===================================================================== */
const CONFIG = {
  // Velocidad de la máquina de escribir (ms por letra). Menor = más rápido.
  typeSpeed: 22,

  // Nombre que aparece en la cajita de quien habla
  speaker: "Cumpleañera",

  // Vidas máximas
  maxLives: 3,

  // Imágenes (carpeta img/)
  img: {
    start: "img/tarta.png",
    thinking: ["img/pensando1.png", "img/pensando2.png"], // alternan
    correct: "img/celebrando.png",
    wrong: ["img/enfadada1.png", "img/enfadada2.png", "img/llorando.png"],
    gameOver: "img/llorando.png",
    victory: "img/victoria.png",
    extra: "img/picara.png", // avatar de la pregunta extra
  },

  // Efectos animados sobre cada imagen. x / y = posición en % de la imagen (0-100).
  fx: {
    "img/tarta.png": [
      { t: "flame", x: 44,   y: 79 },   // vela del 3
      { t: "flame", x: 53.5, y: 79 },   // vela del 7
    ],
    "img/enfadada2.png": [
      { t: "eye", x: 40.8, y: 36.5 },    // ojo izquierdo
      { t: "eye", x: 56.7, y: 36.0 },    // ojo derecho
    ],
    "img/pensando1.png": [
      { t: "q", x: 72, y: 22, d: 0 },
      { t: "q", x: 82, y: 30, d: 0.9 },
      { t: "q", x: 64, y: 14, d: 1.8 },
    ],
    "img/pensando2.png": [
      { t: "q", x: 72, y: 22, d: 0 },
      { t: "q", x: 82, y: 30, d: 0.9 },
      { t: "q", x: 64, y: 14, d: 1.8 },
    ],
  },

  // ---- Pantalla de inicio ----
  welcome: "¡Feliz cumpleaños! 🎂\nPara llegar a tu regalo tendrás que superar 3 pruebas. ¿Te atreves?",
  startButton: "Empezar el reto",

  // ---- Preguntas ----
  questions: [
    {
      q: "Pregunta 1: ¿Cuándo fue nuestro primer beso?",
      options: ["Junio 2018", "Julio 2018", "Junio 2019"],
      correct: 0,
      win: "¡Correcto! Qué buena memoria tienes. ¡Punto para ti!",
      lose: "¡¿Cómo que no?! ¡Eso no es lo que pasó! Piénsalo mejor...",
    },
    {
      q: "Pregunta 2: ¿Cuál es la primera canción de nuestra lista de música?",
      options: [
        '"Young & Unafraid" de The Moth & The Flame',
        '"To My Love" de Bomba Estéreo',
        '"What Went Down" de Foals',
      ],
      correct: 2,
      win: "¡Eso es! Me conoces demasiado bien.",
      lose: "¡Uf! Esa respuesta me ha dolido en el alma...",
    },
    {
      q: "Pregunta 3: ¿Cuál es mi pizza favorita?",
      options: ["Pizza 4 Quesos", "Pizza Diavola", "Pizza de Trufa"],
      correct: 1,
      win: "¡Enhorabuena! Última prueba superada. ¡Eres una crack!",
      lose: "¡Noooo! Hay cosas que no se olvidan... ¡Venga!",
    },
  ],

  // ---- Botón "Dar un beso" (solo en Modo Fácil tras fallar) ----
  kiss: {
    message: "¡Trato hecho! Soborno aceptado... 😘\nEsta vez te lo perdono y recuperas tu corazón.",
    behavior: "advance",
    advanceButton: "Siguiente",
    retryButton: "Volver a intentarlo",
  },
  retryButton: "Volver a intentarlo",
  kissButton: "Dar un beso 😘",
  nextButton: "Siguiente",

  // ---- Game Over (0 corazones) ----
  gameOver: {
    speaker: "GAME OVER 💔",
    message: "Te has quedado sin corazones... 😢\nParece que hoy tocará repasar nuestra historia bajo la lluvia.",
    restartButton: "Empezar de nuevo",
  },

  // ---- Victoria ----
  victory: "¡LO LOGRASTE! 🎉\nHas superado todas las pruebas. Eres oficialmente la mejor del mundo.",
  extraButton: "Pregunta extra...",

  // ---- Pregunta extra ----
  extra: {
    question: "Pregunta extra...\n¿Qué prefieres para terminar la noche?",
    optionA: {
      label: "Premio extra",
      title: "🎁 PREMIO EXTRA",
      text: "Has elegido el premio extra: cena donde tú quieras y un regalo sorpresa. ¡Cobra cuando quieras!",
      img: "img/avaricia.png",
    },
    optionB: {
      label: "Final feliz",
      title: "💖 FINAL FELIZ",
      text: "Has elegido el final feliz: abrazos y unos cuantos orgasmos para recordar. ¡Te quiero!",
      img: "img/sensual.png",
    },
  },
};

/* =====================================================================
   ⚙️  MOTOR DEL JUEGO
   ===================================================================== */
const $ = (id) => document.getElementById(id);
const els = {
  titleScreen: $("titleScreen"),
  gameScreen: $("gameScreen"),
  hud: $("hud"),
  modeBadge: $("modeBadge"),
  hearts: document.querySelectorAll(".heart"),
  rain: $("rain"),
  wrap: $("avatarWrap"),
  fx: $("fx"),
  avatar: $("avatar"),
  text: $("text"),
  speaker: $("speaker"),
  actions: $("actions"),
  more: $("more"),
};

els.avatar.onerror = () => {
  console.warn("No se encuentra la imagen:", els.avatar.src);
  els.avatar.alt = "Falta: " + els.avatar.getAttribute("src");
};

let token = 0;
let skipFn = null;
let thinkCount = 0;
let current = 0;
let fails = 0;
let lives = CONFIG.maxLives;
let difficulty = "easy"; // "easy" | "hard"

// Precarga de imágenes
const imgCache = new Map();
const allImgs = [
  CONFIG.img.start,
  ...CONFIG.img.thinking,
  CONFIG.img.correct,
  ...CONFIG.img.wrong,
  CONFIG.img.gameOver,
  CONFIG.img.victory,
  CONFIG.img.extra,
  CONFIG.extra.optionA.img,
  CONFIG.extra.optionB.img,
];

allImgs.forEach((src) => {
  const img = new Image();
  img.src = src;
  imgCache.set(src, img);
  if (img.decode) img.decode().catch(() => {});
});

/* ---------------- Gestión de Vidas y Efectos ---------------- */
function renderHearts(animateIndex = -1) {
  els.hearts.forEach((heartEl, idx) => {
    const isLost = idx >= lives;
    heartEl.classList.toggle("lost", isLost);
    heartEl.textContent = isLost ? "🖤" : "❤️";
    if (idx === animateIndex) {
      heartEl.classList.remove("shake");
      void heartEl.offsetWidth;
      heartEl.classList.add("shake");
    }
  });
}

function setRain(active) {
  document.body.classList.toggle("rain-mode", active);
  els.rain.innerHTML = "";
  els.rain.classList.toggle("hidden", !active);
  if (!active) return;

  for (let i = 0; i < 65; i++) {
    const drop = document.createElement("span");
    drop.className = "rain-drop";
    drop.style.left = Math.random() * 100 + "%";
    drop.style.animationDuration = (0.65 + Math.random() * 0.55) + "s";
    drop.style.animationDelay = (Math.random() * 1.5) + "s";
    els.rain.appendChild(drop);
  }
}

/* ---------------- Utilidades de UI ---------------- */
function reserveBoxHeight(text) {
  const box = $("dialog");
  box.style.minHeight = "";
  const prevText = els.text.textContent;
  els.text.textContent = text;
  const targetHeight = box.offsetHeight;
  els.text.textContent = prevText;
  box.style.minHeight = targetHeight + "px";
}

function setAvatar(src) {
  els.wrap.classList.remove("slide");
  els.wrap.style.opacity = "0";
  els.fx.innerHTML = "";

  const startAnim = () => {
    void els.wrap.offsetWidth;
    els.wrap.style.opacity = "";
    els.wrap.classList.add("slide");
    buildFx(src);
  };

  const cached = imgCache.get(src);
  els.avatar.src = src;

  if (els.avatar.complete || (cached && cached.complete)) {
    startAnim();
  } else {
    els.avatar.onload = () => {
      els.avatar.onload = null;
      startAnim();
    };
  }
}

function buildFx(src) {
  els.fx.innerHTML = "";
  (CONFIG.fx[src] || []).forEach((f) => {
    const el = document.createElement("span");
    el.style.left = f.x + "%";
    el.style.top = f.y + "%";
    if (f.t === "q") {
      el.className = "fx-q";
      el.textContent = "?";
      el.style.animationDelay = (f.d || 0) + "s";
    } else {
      el.className = "fx-flame" + (f.t === "eye" ? " eye" : "");
      el.style.animationDelay = (Math.random() * 0.5).toFixed(2) + "s";
    }
    els.fx.appendChild(el);
  });
}

els.wrap.addEventListener("click", (e) => {
  if (location.hash !== "#debug") return;
  const r = els.avatar.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
  const y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
  els.speaker.textContent = `x: ${x}  y: ${y}`;
});

function typeText(text) {
  const my = ++token;
  els.text.textContent = "";
  return new Promise((resolve) => {
    let i = 0;
    const iv = setInterval(() => {
      if (my !== token) { clearInterval(iv); return resolve(false); }
      i++;
      els.text.textContent = text.slice(0, i);
      if (i >= text.length) { clearInterval(iv); skipFn = null; resolve(true); }
    }, CONFIG.typeSpeed);
    skipFn = () => {
      if (my !== token) return;
      clearInterval(iv);
      skipFn = null;
      els.text.textContent = text;
      resolve(true);
    };
  });
}

async function say(text, buttons = [], { who = CONFIG.speaker, big = false } = {}) {
  els.actions.innerHTML = "";
  els.speaker.textContent = who;
  els.more.hidden = true;
  reserveBoxHeight(text);
  const done = await typeText(text);
  if (!done) return;
  buttons.forEach((b) => {
    const btn = document.createElement("button");
    btn.className = "btn" + (big ? " big" : "");
    btn.textContent = b.label;
    btn.onclick = b.onClick;
    els.actions.appendChild(btn);
  });
}

$("dialog").addEventListener("click", () => skipFn && skipFn());

function confetti(n = 70) {
  const box = $("confetti");
  const colors = ["#ff8fc1", "#ffe27a", "#8ff0c4", "#c9b6ff", "#7fd0ff"];
  for (let k = 0; k < n; k++) {
    const p = document.createElement("i");
    p.style.left = Math.random() * 100 + "%";
    p.style.background = colors[k % colors.length];
    p.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");
    p.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    p.style.animationDelay = Math.random() * 0.6 + "s";
    box.appendChild(p);
    setTimeout(() => p.remove(), 5500);
  }
}

/* ---------------- Pantallas ---------------- */
function showTitleScreen() {
  setRain(false);
  els.hud.classList.add("hidden");
  els.gameScreen.classList.add("hidden");
  els.titleScreen.classList.remove("hidden");
}

function selectMode(mode) {
  difficulty = mode;
  lives = CONFIG.maxLives;
  current = 0;
  fails = 0;
  renderHearts();

  els.modeBadge.textContent = mode === "easy" ? "💖 MODO FÁCIL" : "🔥 MODO DIFÍCIL";
  els.titleScreen.classList.add("hidden");
  els.gameScreen.classList.remove("hidden");
  // Los corazones siguen ocultos en la pantalla de bienvenida
  els.hud.classList.add("hidden");

  showStart();
}

function showStart() {
  say(CONFIG.welcome, [{ label: CONFIG.startButton, onClick: showQuestion }]);
  setAvatar(CONFIG.img.start);
}

function showQuestion() {
  // Mostrar los corazones a partir de la primera pregunta
  els.hud.classList.remove("hidden");

  const q = CONFIG.questions[current];
  say(
    q.q,
    q.options.map((opt, idx) => ({
      label: opt,
      onClick: () => (idx === q.correct ? showCorrect() : showWrong()),
    })),
    { who: `Prueba ${current + 1}/${CONFIG.questions.length}` }
  );
  setAvatar(CONFIG.img.thinking[thinkCount++ % CONFIG.img.thinking.length]);
}

function showCorrect() {
  confetti(30);
  say(CONFIG.questions[current].win, [{ label: CONFIG.nextButton, onClick: nextStep }], { who: "¡Acierto!" });
  setAvatar(CONFIG.img.correct);
}

function showWrong() {
  confetti(0);
  lives = Math.max(0, lives - 1);
  renderHearts(lives);

  // Si se queda sin corazones -> Game Over
  if (lives <= 0) {
    showGameOver();
    return;
  }

  const buttons = [{ label: CONFIG.retryButton, onClick: showQuestion }];
  if (difficulty === "easy") {
    buttons.push({ label: CONFIG.kissButton, onClick: showKiss });
  }

  say(CONFIG.questions[current].lose, buttons, { who: "¡Fallo!" });
  setAvatar(CONFIG.img.wrong[Math.min(fails++, CONFIG.img.wrong.length - 1)]);
}

function showKiss() {
  confetti(70);
  // Recupera el corazón perdido
  lives = Math.min(CONFIG.maxLives, lives + 1);
  renderHearts(lives - 1);

  const k = CONFIG.kiss;
  const advance = k.behavior === "advance";
  say(
    k.message,
    [
      advance
        ? { label: k.advanceButton, onClick: nextStep }
        : { label: k.retryButton, onClick: showQuestion },
    ],
    { who: "Soborno" }
  );
  setAvatar(CONFIG.img.correct);
}

function showGameOver() {
  setRain(true);
  say(
    CONFIG.gameOver.message,
    [{ label: CONFIG.gameOver.restartButton, onClick: showTitleScreen }],
    { who: CONFIG.gameOver.speaker, big: true }
  );
  setAvatar(CONFIG.img.gameOver);
}

function nextStep() {
  fails = 0;
  current++;
  current < CONFIG.questions.length ? showQuestion() : showVictory();
}

function showVictory() {
  confetti(90);
  say(CONFIG.victory, [{ label: CONFIG.extraButton, onClick: showExtra }], { who: "¡Victoria!", big: true });
  setAvatar(CONFIG.img.victory);
}

function showExtra() {
  const e = CONFIG.extra;
  say(
    e.question,
    [
      { label: e.optionA.label, onClick: () => showEnding(e.optionA) },
      { label: e.optionB.label, onClick: () => showEnding(e.optionB) },
    ],
    { who: "???" }
  );
  setAvatar(CONFIG.img.extra);
}

function showEnding(end) {
  confetti(120);
  say(end.text, [], { who: end.title });
  setAvatar(end.img);
}

// Eventos de la pantalla de inicio
$("btnEasy").addEventListener("click", () => selectMode("easy"));
$("btnHard").addEventListener("click", () => selectMode("hard"));

showTitleScreen();
