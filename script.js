const PARAGRAPHS = [
  "Technology has transformed the way people communicate, learn, and solve everyday problems. Practicing typing regularly helps you express ideas faster and with fewer mistakes, whether you are writing an essay, coding a new project, or sending an important message to a friend.",
  "A calm morning routine can set a positive tone for the entire day. Taking a few minutes to stretch, drink a glass of water, and plan your top priorities makes it much easier to stay focused when school or work gets busy.",
  "Learning to program is a lot like learning a musical instrument. At first, every keystroke feels slow and deliberate, but with consistent practice your fingers begin to move naturally and your mind can focus on creativity instead of mechanics.",
  "Libraries have always been quiet sanctuaries for curiosity and discovery. Surrounded by shelves of history, science, and fiction, readers can explore distant worlds or research complex topics without any distractions.",
  "Good design is not just about making something look attractive on the surface. It is about organizing information clearly so that anyone can understand what to do next without feeling confused or overwhelmed.",
  "Exploring nature on a weekend hike is one of the simplest ways to refresh your mind. The sound of wind through tall trees and the steady rhythm of walking help clear away stress and spark fresh ideas.",
  "Every great software project starts with a small, working prototype. By breaking a big goal into manageable pieces and testing each part carefully, beginners can build impressive applications step by step.",
  "Cooking a homemade meal teaches patience, timing, and attention to detail. Measuring ingredients, watching the heat, and tasting along the way turn simple groceries into something worth sharing around the table."
];
const homeSection = document.getElementById("home-section");
const testSection = document.getElementById("test-section");
const resultsSection = document.getElementById("results-section");

const startTestBtn = document.getElementById("start-test-btn");
const restartTestBtn = document.getElementById("restart-test-btn");
const backHomeBtn = document.getElementById("back-home-btn");
const tryAgainBtn = document.getElementById("try-again-btn");
const resultsHomeBtn = document.getElementById("results-home-btn");

const durationButtons = document.querySelectorAll(".duration-btn");
const timerDisplay = document.getElementById("timer-display");
const timerStatBox = document.querySelector(".stat-timer");
const liveWpmEl = document.getElementById("live-wpm");
const liveAccuracyEl = document.getElementById("live-accuracy");
const liveCharsEl = document.getElementById("live-chars");
const progressFill = document.getElementById("progress-fill");
const testStatusHint = document.getElementById("test-status-hint");

const paragraphDisplay = document.getElementById("paragraph-display");
const typingInput = document.getElementById("typing-input");
const resultWpmEl = document.getElementById("result-wpm");
const resultAccuracyEl = document.getElementById("result-accuracy");
const resultCorrectEl = document.getElementById("result-correct");
const resultIncorrectEl = document.getElementById("result-incorrect");
const resultTotalEl = document.getElementById("result-total");
const resultTimeEl = document.getElementById("result-time");
let selectedDuration = 60;
let timeRemaining = selectedDuration;
let timerInterval = null;
let testStarted = false;
let testFinished = false;
let currentParagraph = "";
let startTimeMs = null;

function showView(viewName) {
  homeSection.classList.remove("active");
  testSection.classList.remove("active");
  resultsSection.classList.remove("active");

  if (viewName === "home") {
    homeSection.classList.add("active");
  } else if (viewName === "test") {
    testSection.classList.add("active");
  } else if (viewName === "results") {
    resultsSection.classList.add("active");
  }
}

function loadRandomParagraph() {
  let nextParagraph = PARAGRAPHS[Math.floor(Math.random() * PARAGRAPHS.length)];
  if (PARAGRAPHS.length > 1 && nextParagraph === currentParagraph) {
    nextParagraph = PARAGRAPHS[(PARAGRAPHS.indexOf(currentParagraph) + 1) % PARAGRAPHS.length];
  }
  currentParagraph = nextParagraph;

  paragraphDisplay.innerHTML = "";
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < currentParagraph.length; i++) {
    const charSpan = document.createElement("span");
    charSpan.textContent = currentParagraph[i];
    if (i === 0) {
      charSpan.classList.add("current");
    }
    fragment.appendChild(charSpan);
  }

  paragraphDisplay.appendChild(fragment);
}

function syncDurationButtons() {
  durationButtons.forEach((btn) => {
    const btnDuration = Number(btn.dataset.duration);
    btn.classList.toggle("active", btnDuration === selectedDuration);
    btn.disabled = testStarted && !testFinished;
  });
}

function resetTest() {
  clearInterval(timerInterval);
  timerInterval = null;
  testStarted = false;
  testFinished = false;
  startTimeMs = null;
  timeRemaining = selectedDuration;

  timerDisplay.textContent = `${timeRemaining}s`;
  timerStatBox.classList.remove("warning");
  liveWpmEl.textContent = "0";
  liveAccuracyEl.textContent = "100%";
  liveCharsEl.textContent = "0";
  progressFill.style.width = "0%";
  testStatusHint.textContent = "Start typing below to begin the timer";

  typingInput.value = "";
  typingInput.disabled = false;

  loadRandomParagraph();
  syncDurationButtons();
}

function calculateWPM(correctChars, elapsedSeconds) {
  if (elapsedSeconds <= 0 || correctChars <= 0) {
    return 0;
  }
  const timeInMinutes = elapsedSeconds / 60;
  return Math.round((correctChars / 5) / timeInMinutes);
}

function calculateAccuracy(correctChars, totalTyped) {
  if (totalTyped <= 0) {
    return 100;
  }
  return Math.round((correctChars / totalTyped) * 100);
}

function evaluateTyping() {
  const typedText = typingInput.value;
  const charSpans = paragraphDisplay.querySelectorAll("span");

  let correctCount = 0;
  let incorrectCount = 0;

  charSpans.forEach((span, index) => {
    const typedChar = typedText[index];
    span.classList.remove("correct", "incorrect", "current");

    if (typedChar == null) {
      if (index === typedText.length) {
        span.classList.add("current");
      }
    } else if (typedChar === span.textContent) {
      span.classList.add("correct");
      correctCount++;
    } else {
      span.classList.add("incorrect");
      incorrectCount++;
    }
  });
  if (typedText.length > charSpans.length) {
    incorrectCount += typedText.length - charSpans.length;
  }

  const totalTyped = typedText.length;
  return {
    correctCount,
    incorrectCount,
    totalTyped
  };
}

function startCountdown() {
  testStarted = true;
  startTimeMs = Date.now();
  testStatusHint.textContent = "Test in progress...";
  syncDurationButtons();

  timerInterval = setInterval(() => {
    timeRemaining--;
    timerDisplay.textContent = `${timeRemaining}s`;

    if (timeRemaining <= 10) {
      timerStatBox.classList.add("warning");
    }
    updateLiveStats();

    if (timeRemaining <= 0) {
      finishTest(selectedDuration);
    }
  }, 1000);
}

function updateLiveStats() {
  const { correctCount, totalTyped } = evaluateTyping();
  const elapsedSeconds = startTimeMs
    ? Math.max(1, Math.round((Date.now() - startTimeMs) / 1000))
    : 0;

  const wpm = testStarted ? calculateWPM(correctCount, elapsedSeconds) : 0;
  const accuracy = calculateAccuracy(correctCount, totalTyped);
  const progressPercent = Math.min(
    100,
    Math.round((totalTyped / currentParagraph.length) * 100)
  );

  liveWpmEl.textContent = String(wpm);
  liveAccuracyEl.textContent = `${accuracy}%`;
  liveCharsEl.textContent = String(totalTyped);
  progressFill.style.width = `${progressPercent}%`;
}

function finishTest(completedSeconds) {
  if (testFinished) return;

  clearInterval(timerInterval);
  timerInterval = null;
  testFinished = true;
  typingInput.disabled = true;
  syncDurationButtons();

  const { correctCount, incorrectCount, totalTyped } = evaluateTyping();
  const timeUsed = Math.max(1, completedSeconds);
  const finalWpm = calculateWPM(correctCount, timeUsed);
  const finalAccuracy = totalTyped > 0 ? calculateAccuracy(correctCount, totalTyped) : 0;

  resultWpmEl.textContent = String(finalWpm);
  resultAccuracyEl.textContent = `${finalAccuracy}%`;
  resultCorrectEl.textContent = String(correctCount);
  resultIncorrectEl.textContent = String(incorrectCount);
  resultTotalEl.textContent = String(totalTyped);
  resultTimeEl.textContent = `${timeUsed}s`;

  showView("results");
}

function handleTypingInput() {
  if (testFinished) {
    return;
  }
  if (!testStarted && typingInput.value.length > 0) {
    startCountdown();
  }

  updateLiveStats();
  if (typingInput.value.length >= currentParagraph.length && testStarted) {
    const elapsedSeconds = Math.max(
      1,
      Math.min(selectedDuration, Math.round((Date.now() - startTimeMs) / 1000))
    );
    finishTest(elapsedSeconds);
  }
}
durationButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    if (testStarted && !testFinished) return;
    selectedDuration = Number(btn.dataset.duration);
    resetTest();
  });
});
startTestBtn.addEventListener("click", () => {
  resetTest();
  showView("test");
  typingInput.focus();
});
restartTestBtn.addEventListener("click", () => {
  resetTest();
  typingInput.focus();
});
backHomeBtn.addEventListener("click", () => {
  resetTest();
  showView("home");
});
tryAgainBtn.addEventListener("click", () => {
  resetTest();
  showView("test");
  typingInput.focus();
});
resultsHomeBtn.addEventListener("click", () => {
  resetTest();
  showView("home");
});
typingInput.addEventListener("input", handleTypingInput);
resetTest();
showView("home");