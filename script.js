/* =====================================================================
   ✏️  CONFIGURACIÓN — EDITA AQUÍ TODOS LOS TEXTOS
   ===================================================================== */
const CONFIG = {
  // Velocidad de la máquina de escribir (ms por letra). Menor = más rápido.
  typeSpeed: 22,

  // Nombre que aparece en la cajita de quien habla
  speaker: "Cumpleañera",

  // Vidas iniciales
  maxLives: 3,

  // Imágenes (carpeta img/)
  img: {
    logo: "img/logo_aniversari.png",
    start: "img/tarta.png",
    thinking: ["img/pensando1.png", "img/pensando2.png"], // alternan
    correct: "img/celebrando.png",
    wrong: ["img/enfadada1.png", "img/enfadada2.png", "img/llorando.png"], // sube el drama con cada fallo
    gameover: "img/llorando.png",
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
      { t: "eye", x: 39.6, y: 31.2 },    // ojo izquierdo
      { t: "eye", x: 56.6, y: 28.7 },    // ojo derecho (más alto)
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

  // ---- Pantalla de título / Selección de dificultad ----
  titleText: "¡Bienvenido a 37 Aniversari Quest!\nElige el modo de dificultad para empezar:",
  easyButton: "Modo Fácil (con beso)",
  hardButton: "Modo Difícil (sin piedad)",

  // ---- Pantalla de intro ----
  welcome: "¡Feliz cumpleaños! 🎂\nPara llegar a tu regalo tendrás que superar 3 pruebas. ¿Te atreves?",
  startButton: "Empezar el reto",

  // ---- Preguntas ----
  questions: [
    {
      q: "Pregunta 1: ¿En qué fecha ocurrió nuestro primer beso?",
      options: ["Junio 2018", "Julio 2018", "Mayo 2019"],
      correct: 0,
      win: "¡Correcto! Qué buena memoria tienes. ¡Punto para ti!",
      lose: "¡¿Cómo que no?! ¡Eso no es lo que pasó! Piénsalo mejor...",
    },
    {
      q: "Pregunta 2: ¿Cual es mi pizza favorita?",
      options: ["Pizza 4 Quesos", "Pizza Diávola", "Pizza de Trufa"],
      correct: 1,
      win: "¡Eso es! Me conoces demasiado bien.",
      lose: "¡Uf! Esa respuesta me ha dolido en el alma...",
    },
    {
      q: "Pregunta 3: ¿Cual es la primera canción de nuestra lista?",
      options: ["\"Young & Unafraid\" de The Moth & The Flame", "\"What Went Down\" de Foals", "\"To My Love\" de Bomba Estéreo"],
      correct: 1,
      win: "¡Enhorabuena! Última prueba superada. ¡Eres una crack!",
      lose: "¡Noooo! Hay cosas que no se olvidan... ¡Venga!",
    },
  ],

  // ---- Botón "Dar un beso" (solo en Modo Fácil tras fallar) ----
  kiss: {
    message: "¡Trato hecho! Soborno aceptado... 😘\nEsta vez te lo perdono y recuperas 1 corazón.",
    behavior: "advance",
    advanceButton: "Siguiente",
    retryButton: "Volver a intentarlo",
  },
  retryButton: "Volver a intentarlo",
  kissButton: "Dar un beso 😘",
  nextButton: "Siguiente",

  // ---- Game Over ----
  gameOver: "GAME OVER 💔\nTe has quedado sin corazones... ¡Tendrás que volver a empezar!",
  restartButton: "Empezar de nuevo",

  // ---- Victoria ----
  victory: "¡LO LOGRASTE! 🎉\nHas superado todas las pruebas. Eres oficialmente la mejor del mundo.",
  extraButton: "Pregunta extra...",

  // ---- Pregunta extra ----
  extra: {
    question: "Pregunta extra...\n¿Qué prefieres para terminar la noche?",
    optionA: {
      label: "Premio extra",
      title: "🎁 PREMIO EXTRA",
      text: "Has elegido el premio extra: cena donde tú quieras y un regalo sorpresa (que esta en camino). ¡Cobra cuando quieras!",
      img: "img/avaricia.png",
    },
    optionB: {
      label: "Final feliz",
      title: "💖 FINAL FELIZ",
      text: "Has elegido el final feliz: abrazos y orgasmos para una noche inolvidable. ¡Te quiero!",
      img: "img/sensual.png",
    },
  },
};

/* =====================================================================
   ⚙️  MOTOR DEL JUEGO
   ===================================================================== */
const $ = (id) => document.getElementById(id);
const els = {
  hud: $("hud"),
  hudMode: $("hudMode"),
  hearts: $("hearts"),
  stage: $("stage"),
  wrap: $("avatarWrap"),
  fx: $("fx"),
  avatar: $("avatar"),
  text: $("text"),
  speaker: $("speaker"),
  actions: $("actions"),
  more: $("more"),
  rain: $("rain"),
};

els.avatar.onerror = () => {
  console.warn("No se encuentra la imagen:", els.avatar.src);
  els.avatar.alt = "Falta: " + els.avatar.getAttribute("src");
};

let token = 0;          // invalida escrituras antiguas
let skipFn = null;      // permite saltar la animación al tocar el diálogo
let thinkCount = 0;
let current = 0;        // pregunta actual
let fails = 0;          // fallos acumulados
let lives = CONFIG.maxLives;
let mode = "easy";      // "easy" | "hard"

// Precarga de imágenes
const allImgs = [
  CONFIG.img.logo,
  CONFIG.img.start,
  ...CONFIG.img.thinking,
  CONFIG.img.correct,
  ...CONFIG.img.wrong,
  CONFIG.img.gameover,
  CONFIG.img.victory,
  CONFIG.img.extra,
  CONFIG.extra.optionA.img,
  CONFIG.extra.optionB.img,
];
allImgs.forEach((s) => { const i = new Image(); i.src = s; });

// HUD de corazones
function renderHearts() {
  els.hearts.innerHTML = "";
  for (let i = 0; i < CONFIG.maxLives; i++) {
    const h = document.createElement("span");
    h.className = "heart" + (i >= lives ? " lost" : "");
    h.textContent = "❤";
    els.hearts.appendChild(h);
  }
}

function setHudVisible(visible) {
  els.hud.hidden = !visible;
  if (visible) {
    els.hudMode.textContent = mode === "easy" ? "MODO FÁCIL" : "MODO DIFÍCIL";
    renderHearts();
  }
}

// Lluvia en Game Over
function startRain() {
  document.body.classList.add("rain-mode");
  els.rain.innerHTML = "";
  for (let i = 0; i < 65; i++) {
    const drop = document.createElement("i");
    drop.style.left = Math.random() * 100 + "%";
    drop.style.animationDuration = (0.6 + Math.random() * 0.7).toFixed(2) + "s";
    drop.style.animationDelay = (Math.random() * 2).toFixed(2) + "s";
    els.rain.appendChild(drop);
  }
}

function stopRain() {
  document.body.classList.remove("rain-mode");
  els.rain.innerHTML = "";
}

// Avatar con slide-in de 350 ms + efectos
function setAvatar(src, isLogo = false) {
  els.stage.classList.toggle("title-stage", isLogo);
  els.avatar.classList.toggle("logo-img", isLogo);
  els.wrap.classList.remove("slide");
  void els.wrap.offsetWidth;
  els.fx.innerHTML = "";
  const same = els.avatar.getAttribute("src") === src;
  els.avatar.src = src;
  els.wrap.classList.add("slide");
  if (same && els.avatar.complete) buildFx(src);
}

els.avatar.addEventListener("load", () => buildFx(els.avatar.getAttribute("src")));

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

// Modo calibración: #debug
els.wrap.addEventListener("click", (e) => {
  if (location.hash !== "#debug") return;
  const r = els.avatar.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
  const y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
  els.speaker.textContent = `x: ${x}  y: ${y}`;
  console.log(`{ x: ${x}, y: ${y} }`);
});

// Máquina de escribir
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
      clearInterval(iv); skipFn = null;
      els.text.textContent = text;
      resolve(true);
    };
  });
}

async function say(text, buttons = [], { who = CONFIG.speaker, big = false } = {}) {
  els.actions.innerHTML = "";
  els.speaker.textContent = who;
  els.more.hidden = true;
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

// Confeti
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
function showTitle() {
  stopRain();
  setHudVisible(false);
  current = 0;
  fails = 0;
  lives = CONFIG.maxLives;
  setAvatar(CONFIG.img.logo, true);
  say(CONFIG.titleText, [
    { label: CONFIG.easyButton, onClick: () => selectMode("easy") },
    { label: CONFIG.hardButton, onClick: () => selectMode("hard") },
  ], { who: "37 Aniversari Quest" });
}

function selectMode(selectedMode) {
  mode = selectedMode;
  lives = CONFIG.maxLives;
  setHudVisible(false);
  showStart();
}

function showStart() {
  current = 0;
  fails = 0;
  setAvatar(CONFIG.img.start);
  say(CONFIG.welcome, [{ label: CONFIG.startButton, onClick: startQuestions }]);
}

function startQuestions() {
  setHudVisible(true);
  showQuestion();
}

function showQuestion() {
  setHudVisible(true);
  const q = CONFIG.questions[current];
  setAvatar(CONFIG.img.thinking[thinkCount++ % CONFIG.img.thinking.length]);
  say(q.q, q.options.map((opt, idx) => ({
    label: opt,
    onClick: () => (idx === q.correct ? showCorrect() : showWrong()),
  })), { who: `Prueba ${current + 1}/${CONFIG.questions.length}` });
}

function showCorrect() {
  setAvatar(CONFIG.img.correct);
  confetti(30);
  say(CONFIG.questions[current].win, [{ label: CONFIG.nextButton, onClick: nextStep }], { who: "¡Acierto!" });
}

function showWrong() {
  lives = Math.max(0, lives - 1);
  renderHearts();
  const wrongImg = CONFIG.img.wrong[Math.min(fails++, CONFIG.img.wrong.length - 1)];

  if (lives <= 0) {
    if (mode === "easy") {
      setAvatar(wrongImg);
      say(CONFIG.questions[current].lose + "\n(¡Último corazón perdido! ¿Das un beso para salvarte?)", [
        { label: CONFIG.kissButton, onClick: showKiss },
        { label: "Rendirse", onClick: showGameOver },
      ], { who: "¡Peligro!" });
    } else {
      showGameOver();
    }
    return;
  }

  setAvatar(wrongImg);
  const btns = [{ label: CONFIG.retryButton, onClick: showQuestion }];
  if (mode === "easy") {
    btns.push({ label: CONFIG.kissButton, onClick: showKiss });
  }
  say(CONFIG.questions[current].lose, btns, { who: "¡Fallo!" });
}

function showKiss() {
  if (lives < CONFIG.maxLives) {
    lives++;
    renderHearts();
  }
  setAvatar(CONFIG.img.correct);
  confetti(70);
  const k = CONFIG.kiss;
  const advance = k.behavior === "advance";
  say(k.message, [advance
    ? { label: k.advanceButton, onClick: nextStep }
    : { label: k.retryButton, onClick: showQuestion }], { who: "Soborno" });
}

function showGameOver() {
  setHudVisible(false);
  startRain();
  setAvatar(CONFIG.img.gameover);
  say(CONFIG.gameOver, [{ label: CONFIG.restartButton, onClick: showTitle }], { who: "Game Over" });
}

function nextStep() {
  fails = 0;
  current++;
  current < CONFIG.questions.length ? showQuestion() : showVictory();
}

function showVictory() {
  setHudVisible(false);
  setAvatar(CONFIG.img.victory);
  confetti(90);
  say(CONFIG.victory, [{ label: CONFIG.extraButton, onClick: showExtra }], { who: "¡Victoria!", big: true });
}

function showExtra() {
  setAvatar(CONFIG.img.extra);
  const e = CONFIG.extra;
  say(e.question, [
    { label: e.optionA.label, onClick: () => showEnding(e.optionA) },
    { label: e.optionB.label, onClick: () => showEnding(e.optionB) },
  ], { who: "???" });
}

function showEnding(end) {
  setAvatar(end.img);
  confetti(120);
  say(end.text, [{ label: CONFIG.restartButton, onClick: showTitle }], { who: end.title });
}

showTitle();
