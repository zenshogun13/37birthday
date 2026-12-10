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
    extra: "img/pensando1.png", // avatar de la pregunta extra (pensativa)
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
const els = { avatar: $("avatar"), text: $("text"), speaker: $("speaker"), actions: $("actions"), more: $("more") };

els.avatar.onerror = () => {
  console.warn("No se encuentra la imagen:", els.avatar.src);
  els.avatar.alt = "Falta: " + els.avatar.getAttribute("src"); // se verá en pantalla si una imagen falla
};

let token = 0;          // invalida escrituras antiguas
let skipFn = null;      // permite saltar la animación al tocar el diálogo
let thinkCount = 0;
let current = 0;        // pregunta actual
let fails = 0;          // fallos en la pregunta actual

// Precarga de imágenes
const allImgs = [CONFIG.img.start, ...CONFIG.img.thinking, CONFIG.img.correct, ...CONFIG.img.wrong,
  CONFIG.img.victory, CONFIG.img.extra, CONFIG.extra.optionA.img, CONFIG.extra.optionB.img];
allImgs.forEach((s) => { const i = new Image(); i.src = s; });

// Avatar con slide-in de 350 ms (se reinicia en cada cambio)
function setAvatar(src) {
  els.avatar.classList.remove("slide");
  void els.avatar.offsetWidth; // reinicia la animación
  els.avatar.src = src;
  els.avatar.classList.add("slide");
}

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
  setAvatar(CONFIG.img.start);
  say(CONFIG.welcome, [{ label: CONFIG.startButton, onClick: showQuestion }]);
}

function showQuestion() {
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
  setAvatar(CONFIG.img.wrong[Math.min(fails++, CONFIG.img.wrong.length - 1)]);
  say(CONFIG.questions[current].lose, [
    { label: CONFIG.retryButton, onClick: showQuestion },
    { label: CONFIG.kissButton, onClick: showKiss },
  ], { who: "¡Fallo!" });
}

function showKiss() {
  setAvatar(CONFIG.img.correct);
  const k = CONFIG.kiss;
  const advance = k.behavior === "advance";
  say(k.message, [advance
    ? { label: k.advanceButton, onClick: nextStep }
    : { label: k.retryButton, onClick: showQuestion }], { who: "Soborno" });
}

function nextStep() {
  fails = 0;
  current++;
  current < CONFIG.questions.length ? showQuestion() : showVictory();
}

function showVictory() {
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
  say(end.text, [], { who: end.title });
}

showStart();
