const questions = [
    {
        question: "¿Dónde fue nuestra primera cita oficial?",
        image: "img/pensando1.png",
        options: ["En el cine", "Tomando algo en el centro", "En la playa"],
        correct: 1
    },
    {
        question: "¿Cuál es nuestra comida favorita para pedir un viernes por la noche?",
        image: "img/pensando1.png",
        options: ["Pizza", "Sushi", "Hamburguesas"],
        correct: 0
    },
    {
        question: "¿Qué es lo que más nos gusta hacer juntos en vacaciones?",
        image: "img/pensando1.png",
        options: ["Quedarnos en el hotel", "Explorar sitios nuevos y comer bien", "Hacer maratón de series"],
        correct: 1
    }
];

let currentMode = "easy";
let currentQuestionIndex = 0;
let lives = 3;
let kissUsedOnCurrent = false;

const hud = document.getElementById("hud");
const levelIndicator = document.getElementById("level-indicator");
const titleScreen = document.getElementById("title-screen");
const introScreen = document.getElementById("intro-screen");
const quizScreen = document.getElementById("quiz-screen");
const victoryScreen = document.getElementById("victory-screen");
const gameoverScreen = document.getElementById("gameover-screen");

const quizImg = document.getElementById("quiz-img");
const questionText = document.getElementById("question-text");
const optionsContainer = document.getElementById("options-container");
const feedbackArea = document.getElementById("feedback-area");
const feedbackText = document.getElementById("feedback-text");
const kissBtn = document.getElementById("kiss-btn");
const nextQuestionBtn = document.getElementById("next-question-btn");
const rainContainer = document.getElementById("rain-container");

function showScreen(screenToShow) {
    [titleScreen, introScreen, quizScreen, victoryScreen, gameoverScreen].forEach(s => {
        s.classList.add("hidden");
        s.classList.remove("active");
    });
    screenToShow.classList.remove("hidden");
    screenToShow.classList.add("active");
}

function updateHearts() {
    for (let i = 1; i <= 3; i++) {
        const heartEl = document.getElementById(`heart-${i}`);
        if (i <= lives) {
            heartEl.classList.remove("lost");
        } else {
            heartEl.classList.add("lost");
        }
    }
}

function startIntro(mode) {
    currentMode = mode;
    lives = 3;
    currentQuestionIndex = 0;
    hud.classList.add("hidden");
    stopRain();
    updateHearts();
    showScreen(introScreen);
}

function startQuiz() {
    hud.classList.remove("hidden");
    showScreen(quizScreen);
    loadQuestion();
}

function loadQuestion() {
    kissUsedOnCurrent = false;
    const q = questions[currentQuestionIndex];
    levelIndicator.textContent = `PREGUNTA ${currentQuestionIndex + 1}/${questions.length}`;
    quizImg.src = q.image;
    questionText.textContent = q.question;

    optionsContainer.innerHTML = "";
    feedbackArea.classList.add("hidden");
    kissBtn.classList.add("hidden");

    q.options.forEach((optText, index) => {
        const btn = document.createElement("button");
        btn.className = "pixel-btn option-btn";
        btn.textContent = optText;
        btn.onclick = () => selectAnswer(index, btn);
        optionsContainer.appendChild(btn);
    });
}

function selectAnswer(selectedIndex, selectedBtn) {
    const q = questions[currentQuestionIndex];
    const allBtns = optionsContainer.querySelectorAll(".option-btn");
    allBtns.forEach(b => b.disabled = true);

    feedbackArea.classList.remove("hidden");

    if (selectedIndex === q.correct) {
        selectedBtn.classList.add("correct");
        feedbackText.textContent = "¡Correcto! Sabía que te acordarías ❤️";
        kissBtn.classList.add("hidden");
        nextQuestionBtn.classList.remove("hidden");
    } else {
        selectedBtn.classList.add("wrong");
        allBtns[q.correct].classList.add("correct");
        lives--;
        updateHearts();

        if (lives <= 0) {
            if (currentMode === "easy") {
                feedbackText.textContent = "¡Oh no! Has perdido tu último corazón... ¿o quieres dar un beso?";
                kissBtn.classList.remove("hidden");
                nextQuestionBtn.textContent = "Ver resultado";
                nextQuestionBtn.classList.remove("hidden");
            } else {
                triggerGameOver();
            }
            return;
        }

        if (currentMode === "easy") {
            feedbackText.textContent = "¡Ups! Fallaste y perdiste 1 corazón. Puedes recuperarlo con un beso.";
            kissBtn.classList.remove("hidden");
        } else {
            feedbackText.textContent = "¡Fallaste! En modo difícil no hay piedad (-1 corazón).";
            kissBtn.classList.add("hidden");
        }
        nextQuestionBtn.textContent = "Siguiente";
        nextQuestionBtn.classList.remove("hidden");
    }
}

function useKiss() {
    if (kissUsedOnCurrent) return;
    kissUsedOnCurrent = true;
    if (lives < 3) {
        lives++;
        updateHearts();
    }
    kissBtn.classList.add("hidden");
    feedbackText.textContent = "¡Beso recibido! ❤️ Has recuperado 1 corazón.";
    nextQuestionBtn.textContent = "Siguiente";
}

function nextQuestion() {
    if (lives <= 0) {
        triggerGameOver();
        return;
    }

    currentQuestionIndex++;
    if (currentQuestionIndex < questions.length) {
        loadQuestion();
    } else {
        hud.classList.add("hidden");
        showScreen(victoryScreen);
    }
}

function triggerGameOver() {
    hud.classList.add("hidden");
    showScreen(gameoverScreen);
    startRain();
}

function startRain() {
    document.body.classList.add("rain-mode");
    rainContainer.innerHTML = "";
    rainContainer.classList.remove("hidden");

    for (let i = 0; i < 65; i++) {
        const drop = document.createElement("div");
        drop.className = "raindrop";
        drop.style.left = `${Math.random() * 100}%`;
        drop.style.animationDuration = `${0.6 + Math.random() * 0.7}s`;
        drop.style.animationDelay = `${Math.random() * 2}s`;
        rainContainer.appendChild(drop);
    }
}

function stopRain() {
    document.body.classList.remove("rain-mode");
    rainContainer.classList.add("hidden");
    rainContainer.innerHTML = "";
}

function resetGame() {
    stopRain();
    hud.classList.add("hidden");
    lives = 3;
    currentQuestionIndex = 0;
    updateHearts();
    showScreen(titleScreen);
}
