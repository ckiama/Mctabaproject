// QuizMaster — Main Game Logic

const DIFFICULTIES = {
  easy: { label: "Easy", seconds: 20, multiplier: 1 },
  medium: { label: "Medium", seconds: 15, multiplier: 1.5 },
  hard: { label: "Hard", seconds: 10, multiplier: 2 },
};

const STORAGE_KEY = "quizmaster_highscores_v1";

const state = {
  category: "kenya-trivia",
  difficulty: "medium",
  questions: [],
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  wrongCount: 0,
  timeoutCount: 0,
  timeLeft: 15,
  timerId: null,
  locked: false,
  soundEnabled: true,
  history: [],
};

// DOM Elements
const screens = {
  home: document.getElementById("home-screen"),
  quiz: document.getElementById("quiz-screen"),
  results: document.getElementById("results-screen"),
  review: document.getElementById("review-screen"),
};

const quizCategoryLabel = document.getElementById("quiz-category-label");
const quizScoreLabel = document.getElementById("quiz-score-label");
const quizTimerLabel = document.getElementById("quiz-timer-label");
const quizProgressFill = document.getElementById("quiz-progress-fill");
const timerProgressFill = document.getElementById("timer-progress-fill");
const questionCounter = document.getElementById("question-counter");
const questionText = document.getElementById("question-text");
const answersGrid = document.getElementById("answers-grid");

const gradeBadge = document.getElementById("grade-badge");
const finalScoreText = document.getElementById("final-score-text");
const weightedScoreText = document.getElementById("weighted-score-text");
const statCorrect = document.getElementById("stat-correct");
const statWrong = document.getElementById("stat-wrong");
const statTimeout = document.getElementById("stat-timeout");
const saveScoreForm = document.getElementById("save-score-form");
const playerNameInput = document.getElementById("player-name-input");
const scoreSavedMsg = document.getElementById("score-saved-msg");
const miniLbCategory = document.getElementById("mini-lb-category");
const miniLeaderboardList = document.getElementById("mini-leaderboard-list");
const reviewList = document.getElementById("review-list");

const highscoresModal = document.getElementById("highscores-modal");
const globalLeaderboardList = document.getElementById("global-leaderboard-list");
const soundToggleBtn = document.getElementById("sound-toggle");
const themeToggleBtn = document.getElementById("theme-toggle");

const THEMES = [
  { id: "lion", label: "🦁 Theme: Lion" },
  { id: "blue", label: "🔵 Theme: Blue" },
  { id: "black", label: "⚫ Theme: Black" },
  { id: "white", label: "⚪ Theme: White" },
];
let currentThemeIndex = 0;

function applyTheme(themeId) {
  document.body.classList.remove("theme-blue", "theme-black", "theme-white");
  if (themeId !== "lion") {
    document.body.classList.add(`theme-${themeId}`);
  }
  const idx = THEMES.findIndex((t) => t.id === themeId);
  currentThemeIndex = idx >= 0 ? idx : 0;
  themeToggleBtn.textContent = THEMES[currentThemeIndex].label;
  localStorage.setItem("quizmaster_theme", THEMES[currentThemeIndex].id);
}

applyTheme(localStorage.getItem("quizmaster_theme") || "lion");

// ==========================================
// Web Audio API Sound Effects
// ==========================================
let audioCtx = null;

function playTone(freq, duration, type = "sine", delay = 0) {
  if (!state.soundEnabled) return;
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, audioCtx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(audioCtx.currentTime + delay);
    osc.stop(audioCtx.currentTime + delay + duration);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

function playCorrectSound() {
  playTone(523.25, 0.12, "sine", 0);
  playTone(659.25, 0.18, "sine", 0.1);
}

function playWrongSound() {
  playTone(220, 0.22, "sawtooth", 0);
  playTone(175, 0.25, "sawtooth", 0.12);
}

function playTickWarning() {
  playTone(880, 0.06, "triangle", 0);
}

function playFanfare() {
  playTone(523.25, 0.14, "sine", 0);
  playTone(659.25, 0.14, "sine", 0.12);
  playTone(783.99, 0.14, "sine", 0.24);
  playTone(1046.5, 0.3, "sine", 0.36);
}

// ==========================================
// Screen Navigation
// ==========================================
function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

// ==========================================
// Quiz Flow
// ==========================================
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionAnswers(q) {
  const indexed = q.answers.map((text, idx) => ({
    text,
    isCorrect: idx === q.correct,
  }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    answers: shuffled.map((item) => item.text),
    correct: shuffled.findIndex((item) => item.isCorrect),
  };
}

function startQuiz(category) {
  clearInterval(state.timerId);
  state.category = category;
  state.questions = shuffleArray(
    QUESTIONS.filter((q) => q.category === category).map(shuffleQuestionAnswers)
  );
  state.currentIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.wrongCount = 0;
  state.timeoutCount = 0;
  state.history = [];
  state.locked = false;

  quizCategoryLabel.textContent = CATEGORY_LABELS[category];
  scoreSavedMsg.hidden = true;
  saveScoreForm.hidden = false;
  playerNameInput.value = "";

  showScreen("quiz");
  renderQuestion();
}

function renderQuestion() {
  clearInterval(state.timerId);
  state.locked = false;

  const q = state.questions[state.currentIndex];
  const total = state.questions.length;
  const diffConfig = DIFFICULTIES[state.difficulty];

  state.timeLeft = diffConfig.seconds;
  quizScoreLabel.textContent = `Score: ${state.score}/${total}`;
  questionCounter.textContent = `Question ${state.currentIndex + 1} of ${total}`;
  quizProgressFill.style.width = `${(state.currentIndex / total) * 100}%`;

  // Re-trigger slide-in animation
  const card = document.getElementById("question-card");
  card.style.animation = "none";
  card.offsetHeight; // force reflow
  card.style.animation = "";

  questionText.textContent = q.question;
  answersGrid.innerHTML = "";

  q.answers.forEach((answerText, idx) => {
    const btn = document.createElement("button");
    btn.className = "answer-btn";
    btn.style.animationDelay = `${idx * 60}ms`;
    btn.textContent = `${idx + 1}. ${answerText}`;
    btn.addEventListener("click", () => handleAnswer(idx));
    answersGrid.appendChild(btn);
  });

  updateTimerUI();
  state.timerId = setInterval(() => {
    state.timeLeft--;
    updateTimerUI();
    if (state.timeLeft <= 5 && state.timeLeft > 0) {
      playTickWarning();
    }
    if (state.timeLeft <= 0) {
      clearInterval(state.timerId);
      handleTimeout();
    }
  }, 1000);
}

function updateTimerUI() {
  const maxSeconds = DIFFICULTIES[state.difficulty].seconds;
  quizTimerLabel.textContent = `⏱ ${state.timeLeft}s`;
  quizTimerLabel.classList.toggle("warning", state.timeLeft <= 5);

  const pct = Math.max(0, (state.timeLeft / maxSeconds) * 100);
  timerProgressFill.style.width = `${pct}%`;
  timerProgressFill.style.backgroundColor =
    state.timeLeft <= 5 ? "var(--red)" : state.timeLeft <= 9 ? "var(--amber)" : "var(--green)";
}

function handleAnswer(selectedIndex) {
  if (state.locked) return;
  state.locked = true;
  clearInterval(state.timerId);

  const q = state.questions[state.currentIndex];
  const buttons = answersGrid.querySelectorAll(".answer-btn");
  buttons.forEach((b) => (b.disabled = true));

  const isCorrect = selectedIndex === q.correct;
  if (isCorrect) {
    state.score++;
    state.correctCount++;
    buttons[selectedIndex].classList.add("correct");
    playCorrectSound();
  } else {
    state.wrongCount++;
    buttons[selectedIndex].classList.add("wrong");
    buttons[q.correct].classList.add("correct");
    playWrongSound();
  }

  state.history.push({
    question: q.question,
    answers: q.answers,
    correctIndex: q.correct,
    selectedIndex,
    timedOut: false,
  });

  quizScoreLabel.textContent = `Score: ${state.score}/${state.questions.length}`;
  setTimeout(advanceQuestion, 2000);
}

function handleTimeout() {
  if (state.locked) return;
  state.locked = true;
  state.timeoutCount++;

  const q = state.questions[state.currentIndex];
  const buttons = answersGrid.querySelectorAll(".answer-btn");
  buttons.forEach((b) => (b.disabled = true));
  buttons[q.correct].classList.add("correct");
  playWrongSound();

  state.history.push({
    question: q.question,
    answers: q.answers,
    correctIndex: q.correct,
    selectedIndex: null,
    timedOut: true,
  });

  setTimeout(advanceQuestion, 2000);
}

function advanceQuestion() {
  state.currentIndex++;
  if (state.currentIndex < state.questions.length) {
    renderQuestion();
  } else {
    showResults();
  }
}

// ==========================================
// Results & High Scores
// ==========================================
function getGrade(percent) {
  if (percent >= 80) return "A";
  if (percent >= 60) return "B";
  if (percent >= 40) return "C";
  return "F";
}

function showResults() {
  const total = state.questions.length;
  const percent = Math.round((state.score / total) * 100);
  const grade = getGrade(percent);
  const diff = DIFFICULTIES[state.difficulty];
  const weighted = (state.score * diff.multiplier).toFixed(1);

  quizProgressFill.style.width = "100%";
  gradeBadge.textContent = grade;
  gradeBadge.className = `grade-badge grade-${grade}`;
  finalScoreText.textContent = `You scored ${state.score}/${total}! (${percent}%)`;
  weightedScoreText.textContent = `Points: ${weighted} (${diff.multiplier}× ${diff.label})`;

  statCorrect.textContent = state.correctCount;
  statWrong.textContent = state.wrongCount;
  statTimeout.textContent = state.timeoutCount;

  miniLbCategory.textContent = CATEGORY_LABELS[state.category];
  renderMiniLeaderboard();

  showScreen("results");
  playFanfare();
  if (state.score === total) launchEmojiCelebration();
  if (percent >= 80) launchConfetti();
}

function loadHighScores() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveHighScore(name) {
  const scores = loadHighScores();
  const entry = {
    name: name.trim(),
    score: state.score,
    total: state.questions.length,
    category: CATEGORY_LABELS[state.category],
    date: new Date().toISOString().split("T")[0],
  };

  scores.push(entry);
  scores.sort((a, b) => b.score - a.score);
  const top10 = scores.slice(0, 10);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(top10));
}

function renderLeaderboardList(listEl, entries) {
  listEl.innerHTML = "";
  if (entries.length === 0) {
    listEl.innerHTML = `<li class="leaderboard-item"><span>No scores yet. Be the first!</span></li>`;
    return;
  }
  entries.forEach((entry, idx) => {
    const li = document.createElement("li");
    li.className = "leaderboard-item";
    li.innerHTML = `
      <span><strong>#${idx + 1}</strong> ${escapeHtml(entry.name)} · <small>${escapeHtml(entry.category)}</small></span>
      <span><strong>${entry.score}/${entry.total}</strong> · <small>${entry.date}</small></span>
    `;
    listEl.appendChild(li);
  });
}

function renderMiniLeaderboard() {
  const catName = CATEGORY_LABELS[state.category];
  const filtered = loadHighScores()
    .filter((s) => s.category === catName)
    .slice(0, 5);
  renderLeaderboardList(miniLeaderboardList, filtered);
}

function renderGlobalLeaderboard() {
  renderLeaderboardList(globalLeaderboardList, loadHighScores());
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

// ==========================================
// Answer Review
// ==========================================
function showReview() {
  reviewList.innerHTML = "";
  state.history.forEach((item, idx) => {
    const div = document.createElement("div");
    div.className = "review-item";

    const userAnswerText = item.timedOut
      ? "Timed out (no answer)"
      : item.answers[item.selectedIndex];
    const isRight = !item.timedOut && item.selectedIndex === item.correctIndex;

    div.innerHTML = `
      <h4>${idx + 1}. ${escapeHtml(item.question)}</h4>
      <p class="${isRight ? "review-ans-correct" : "review-ans-wrong"}">
        Your answer: ${escapeHtml(userAnswerText)}
      </p>
      <p class="review-ans-correct">
        Correct answer: ${escapeHtml(item.answers[item.correctIndex])}
      </p>
    `;
    reviewList.appendChild(div);
  });
  showScreen("review");
}

function launchEmojiCelebration() {
  const container = document.createElement("div");
  container.className = "emoji-celebration";
  document.body.appendChild(container);

  const emojis = ["🎊", "🎉"];
  for (let i = 0; i < 28; i++) {
    const span = document.createElement("span");
    span.className = "floating-emoji";
    span.textContent = emojis[i % emojis.length];
    span.style.left = `${Math.random() * 94 + 2}%`;
    span.style.animationDelay = `${Math.random() * 0.8}s`;
    span.style.fontSize = `${Math.random() * 1.4 + 1.8}rem`;
    container.appendChild(span);
  }

  setTimeout(() => {
    container.remove();
  }, 3000);
}

// ==========================================
// Confetti Animation (on >= 80% score)
// ==========================================
function launchConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#38bdf8"];
  const pieces = Array.from({ length: 80 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * -canvas.height,
    size: Math.random() * 7 + 4,
    speed: Math.random() * 4 + 2,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.y += p.speed;
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x, p.y, p.size, p.size);
    });
    frame++;
    if (frame < 120) {
      requestAnimationFrame(draw);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  draw();
}

// ==========================================
// Event Listeners
// ==========================================
document.querySelectorAll(".diff-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".diff-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.difficulty = btn.dataset.diff;
  });
});

document.querySelectorAll(".category-card .start-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    const card = e.target.closest(".category-card");
    startQuiz(card.dataset.category);
  });
});

document.getElementById("brand-home").addEventListener("click", () => {
  clearInterval(state.timerId);
  showScreen("home");
});

themeToggleBtn.addEventListener("click", () => {
  const next = THEMES[(currentThemeIndex + 1) % THEMES.length];
  applyTheme(next.id);
});

soundToggleBtn.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  soundToggleBtn.textContent = state.soundEnabled ? "🔊 Sound On" : "🔇 Sound Off";
});

saveScoreForm.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!playerNameInput.value.trim()) return;
  saveHighScore(playerNameInput.value);
  saveScoreForm.hidden = true;
  scoreSavedMsg.hidden = false;
  renderMiniLeaderboard();
});

document.getElementById("review-answers-btn").addEventListener("click", showReview);
document.getElementById("back-to-results-btn").addEventListener("click", () => showScreen("results"));
document.getElementById("play-again-btn").addEventListener("click", () => startQuiz(state.category));
document.getElementById("choose-category-btn").addEventListener("click", () => showScreen("home"));

document.getElementById("open-highscores-btn").addEventListener("click", () => {
  renderGlobalLeaderboard();
  highscoresModal.hidden = false;
});
document.getElementById("close-highscores-btn").addEventListener("click", () => {
  highscoresModal.hidden = true;
});
document.getElementById("modal-backdrop").addEventListener("click", () => {
  highscoresModal.hidden = true;
});
document.getElementById("clear-scores-btn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderGlobalLeaderboard();
});

// Keyboard shortcuts (1-4) during active quiz
document.addEventListener("keydown", (e) => {
  if (!screens.quiz.classList.contains("active") || state.locked) return;
  const num = parseInt(e.key, 10);
  if (num >= 1 && num <= 4) {
    handleAnswer(num - 1);
  }
});
