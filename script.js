/* =====================================================================
   ✏️  CONFIGURACIÓN — EDITA AQUÍ TODOS LOS TEXTOS
   ===================================================================== */
const CONFIG = {
  // Velocidad de la máquina de escribir (ms por letra). Menor = más rápido.
  typeSpeed: 22,

  // Nombre que aparece en la cajita de quien habla
  speaker: "Cumpleañera",

  // Imágenes (carpeta img/)
  img: {
    start: "img/tarta.png",
    thinking: ["img/pensando1.png", "img/pensando2.png"], // alternan
    correct: "img/celebrando.png",
    wrong: ["img/enfadada1.png", "img/enfadada2.png", "img/llorando.png"], // sube el drama con cada fallo en la misma pregunta
    victory: "img/victoria.png",
    extra: "img/picara.png", // avatar de la pregunta extra
  },

  // Efectos animados sobre cada imagen. x / y = posición en % de la imagen (0-100).
  // "flame" = llama de vela | "eye" = ojo de fuego | "q" = interrogación flotante
  // Truco para ajustar posiciones: abre la web con #debug al final de la URL
  // (…/37birthday/#debug) y toca la imagen: arriba verás las coordenadas exactas.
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
  // options: 3 opciones | correct: posición de la correcta (0, 1 o 2)
  // win: mensaje al acertar | lose: queja al fallar
  questions: [
    {
      q: "Pregunta 1: ¿Dónde fue nuestra primera cita?",
      options: ["En el cine", "En una cafetería", "En la playa"],
      correct: 1,
      win: "¡Correcto! Qué buena memoria tienes. ¡Punto para ti!",
      lose: "¡¿Cómo que no?! ¡Eso no es lo que pasó! Piénsalo mejor...",
    },
    {
      q: "Pregunta 2: ¿Cuál es mi comida favorita?",
      options: ["Pizza", "Sushi", "Tortilla de patatas"],
      correct: 0,
      win: "¡Eso es! Me conoces demasiado bien.",
      lose: "¡Uf! Esa respuesta me ha dolido en el alma...",
    },
    {
      q: "Pregunta 3: ¿Qué día nos conocimos?",
      options: ["14 de febrero", "3 de mayo", "21 de septiembre"],
      correct: 2,
      win: "¡Enhorabuena! Última prueba superada. ¡Eres una crack!",
      lose: "¡Noooo! Hay cosas que no se olvidan... ¡Venga!",
    },
  ],

  // ---- Botón "Dar un beso" (tras fallar) ----
  kiss: {
    message: "¡Trato hecho! Soborno aceptado... 😘\nEsta vez te lo perdono.",
    // "advance" = te deja pasar a la siguiente pregunta (cuenta como superada)
    // "retry"   = solo te deja volver a intentar la misma pregunta
    behavior: "advance",
    advanceButton: "Siguiente",
    retryButton: "Volver a intentarlo",
  },
  retryButton: "Volver a intentarlo",
  kissButton: "Dar un beso",
  nextButton: "Siguiente",

  // ---- Victoria ----
  victory: "¡LO LOGRASTE! 🎉\nHas superado todas las pruebas. Eres oficialmente la mejor del mundo.",
  extraButton: "Pregunta extra...",

  // ---- Pregunta extra ----
  extra: {
    question: "Pregunta extra...\n¿Qué prefieres para terminar la noche?",
    // Cada final: label del botón, título, texto de la tarjeta final e imagen
    optionA: {
      label: "Premio extra",
      title: "🎁 PREMIO EXTRA",
      text: "Has elegido el premio extra: cena donde tú quieras y un regalo sorpresa. ¡Cobra cuando quieras!",
      img: "img/avaricia.png",
    },
    optionB: {
      label: "Final feliz",
      title: "💖 FINAL FELIZ",
      text: "Has elegido el final feliz: abrazos, pastel y una noche para recordar. ¡Te quiero!",
      img: "img/sensual.png",
    },
  },
};

/* =====================================================================
   ⚙️  MOTOR DEL JUEGO (no hace falta tocar)
   ===================================================================== */
const $ = (id) => document.getElementById(id);
const els = { wrap: $("avatarWrap"), fx: $("fx"), avatar: $("avatar"), text: $("text"), speaker: $("speaker"), actions: $("actions"), more: $("more") };

els.avatar.onerror = () => {
  console.warn("No se encuentra la imagen:", els.avatar.src);
  els.avatar.alt = "Falta: " + els.avatar.getAttribute("src");
};

let token = 0;          // invalida escrituras antiguas
let skipFn = null;      // permite saltar la animación al tocar el diálogo
let thinkCount = 0;
let current = 0;        // pregunta actual
let fails = 0;          // fallos en la pregunta actual

// Precarga y decodificación en memoria para evitar el retraso al cambiar de imagen
const imgCache = new Map();
const allImgs = [CONFIG.img.start, ...CONFIG.img.thinking, CONFIG.img.correct, ...CONFIG.img.wrong,
  CONFIG.img.victory, CONFIG.img.extra, CONFIG.extra.optionA.img, CONFIG.extra.optionB.img];

allImgs.forEach((src) => {
  const img = new Image();
  img.src = src;
  imgCache.set(src, img);
  if (img.decode) img.decode().catch(() => {});
});

// Reserva el alto final de la caja de texto antes de animar para que el avatar no cambie de tamaño
function reserveBoxHeight(text) {
  const box = $("dialog");
  box.style.minHeight = "";
  const prevText = els.text.textContent;
  els.text.textContent = text;
  const targetHeight = box.offsetHeight;
  els.text.textContent = prevText;
  box.style.minHeight = targetHeight + "px";
}

// Avatar con cambio instantáneo (sin flash de la imagen anterior) + slide-in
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

// Modo calibración: añade #debug a la URL y toca la imagen para ver sus coordenadas en %
els.wrap.addEventListener("click", (e) => {
  if (location.hash !== "#debug") return;
  const r = els.avatar.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width * 100).toFixed(1);
  const y = ((e.clientY - r.top) / r.height * 100).toFixed(1);
  els.speaker.textContent = `x: ${x}  y: ${y}`;
  console.log(`{ x: ${x}, y: ${y} }`);
});

// Máquina de escribir; devuelve true al terminar, false si fue cancelada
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

// Muestra un texto y, al terminar de escribirlo, los botones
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
function showStart() {
  current = 0;
  fails = 0;
  say(CONFIG.welcome, [{ label: CONFIG.startButton, onClick: showQuestion }]);
  setAvatar(CONFIG.img.start);
}

function showQuestion() {
  const q = CONFIG.questions[current];
  say(q.q, q.options.map((opt, idx) => ({
    label: opt,
    onClick: () => (idx === q.correct ? showCorrect() : showWrong()),
  })), { who: `Prueba ${current + 1}/${CONFIG.questions.length}` });
  setAvatar(CONFIG.img.thinking[thinkCount++ % CONFIG.img.thinking.length]);
}

function showCorrect() {
  confetti(30);
  say(CONFIG.questions[current].win, [{ label: CONFIG.nextButton, onClick: nextStep }], { who: "¡Acierto!" });
  setAvatar(CONFIG.img.correct);
}

function showWrong() {
  confetti(0);
  say(CONFIG.questions[current].lose, [
    { label: CONFIG.retryButton, onClick: showQuestion },
    { label: CONFIG.kissButton, onClick: showKiss },
  ], { who: "¡Fallo!" });
  setAvatar(CONFIG.img.wrong[Math.min(fails++, CONFIG.img.wrong.length - 1)]);
}

function showKiss() {
  confetti(70);
  const k = CONFIG.kiss;
  const advance = k.behavior === "advance";
  say(k.message, [advance
    ? { label: k.advanceButton, onClick: nextStep }
    : { label: k.retryButton, onClick: showQuestion }], { who: "Soborno" });
  setAvatar(CONFIG.img.correct);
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
  say(e.question, [
    { label: e.optionA.label, onClick: () => showEnding(e.optionA) },
    { label: e.optionB.label, onClick: () => showEnding(e.optionB) },
  ], { who: "???" });
  setAvatar(CONFIG.img.extra);
}

function showEnding(end) {
  confetti(120);
  say(end.text, [], { who: end.title });
  setAvatar(end.img);
}

showStart();
