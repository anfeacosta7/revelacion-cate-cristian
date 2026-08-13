import { buildWhatsAppUrl, cleanName, getCountdown, isValidName, isValidVote } from "./lib.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const screens = [...document.querySelectorAll("[data-screen]")];
const progressSteps = [...document.querySelectorAll("[data-progress]")];
const voteButtons = [...document.querySelectorAll("[data-vote]")];
const trackButton = document.querySelector("#track-button");
const continueButton = document.querySelector("#continue-button");
const soundButton = document.querySelector("#sound-toggle");
const form = document.querySelector("#rsvp-form");
const nameInput = document.querySelector("#guest-name");
const nameError = document.querySelector("#name-error");
const selectionStatus = document.querySelector("#selection-status");
const voteSummary = document.querySelector("#vote-summary");
const voteSummaryLabel = document.querySelector("#vote-summary-label");
const confettiCanvas = document.querySelector("#confetti");

let selectedVote = isValidVote(localStorage.getItem("nuevoKi.vote")) ? localStorage.getItem("nuevoKi.vote") : null;
let muted = localStorage.getItem("nuevoKi.muted") === "true";
let audioContext;
let currentStep = 1;
let radarBeepTimer;
let radarBeepCount = 0;

function showScreen(step) {
  currentStep = step;
  stopRadarLoop();
  screens.forEach((screen) => {
    const current = Number(screen.dataset.screen) === step;
    screen.hidden = !current;
    screen.classList.toggle("is-active", current);
  });
  progressSteps.forEach((item) => {
    const itemStep = Number(item.dataset.progress);
    item.classList.toggle("is-active", itemStep === step);
    item.classList.toggle("is-complete", itemStep < step);
  });
  const heading = document.querySelector(`[data-screen="${step}"] h1, [data-screen="${step}"] h2`);
  heading?.setAttribute("tabindex", "-1");
  requestAnimationFrame(() => heading?.focus({ preventScroll: true }));
  window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
  if (step === 2 && !selectedVote) startRadarLoop();
}

function setMuted(next) {
  muted = next;
  localStorage.setItem("nuevoKi.muted", String(muted));
  soundButton.setAttribute("aria-pressed", String(muted));
  soundButton.setAttribute("aria-label", muted ? "Activar efectos de sonido" : "Silenciar efectos de sonido");
  soundButton.querySelector(".sound-toggle__icon").textContent = muted ? "×" : "♪";
  soundButton.querySelector(".sound-toggle__label").textContent = muted ? "Silencio" : "Sonido";
  if (muted) stopRadarLoop();
  else if (currentStep === 2 && !selectedVote) startRadarLoop();
}

function getAudioContext() {
  if (!audioContext) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    audioContext = new AudioContext();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playTone(frequency, start, duration, type = "sine", volume = 0.06) {
  if (muted) return;
  const context = getAudioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, context.currentTime + start);
  gain.gain.setValueAtTime(0.0001, context.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + start + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(context.currentTime + start);
  oscillator.stop(context.currentTime + start + duration + 0.02);
}

function playSweep(fromFrequency, toFrequency, start, duration, volume = 0.04) {
  if (muted) return;
  const context = getAudioContext();
  if (!context) return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const beginsAt = context.currentTime + start;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(fromFrequency, beginsAt);
  oscillator.frequency.exponentialRampToValueAtTime(toFrequency, beginsAt + duration);
  gain.gain.setValueAtTime(0.0001, beginsAt);
  gain.gain.exponentialRampToValueAtTime(volume, beginsAt + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, beginsAt + duration);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(beginsAt);
  oscillator.stop(beginsAt + duration + 0.02);
}

function playScanSound() {
  playSweep(180, 1240, 0, 0.72, 0.027);
  [0.08, 0.28, 0.48, 0.68].forEach((start, index) => {
    playTone(index % 2 ? 1040 : 820, start, 0.075, "square", 0.025);
    playTone(index % 2 ? 2080 : 1640, start + 0.025, 0.055, "sine", 0.018);
  });
  playSweep(760, 1480, 0.78, 0.28, 0.04);
  playTone(1480, 1.02, 0.22, "triangle", 0.035);
}

function playRadarBeep() {
  const frequency = radarBeepCount % 2 ? 1160 : 980;
  radarBeepCount += 1;
  playTone(frequency, 0, 0.07, "square", 0.022);
  playTone(frequency * 2, 0.018, 0.045, "sine", 0.012);
}

function startRadarLoop() {
  if (radarBeepTimer || muted || selectedVote || currentStep !== 2 || document.hidden) return;
  soundButton.classList.add("is-scanning");
  playRadarBeep();
  radarBeepTimer = window.setInterval(playRadarBeep, 500);
}

function stopRadarLoop() {
  soundButton.classList.remove("is-scanning");
  if (radarBeepTimer) window.clearInterval(radarBeepTimer);
  radarBeepTimer = undefined;
}

function playVoteSound(vote) {
  const base = vote === "Azul" ? 440 : 520;
  playTone(base, 0, 0.2, "sine", 0.055);
  playTone(base * 1.5, 0.1, 0.28, "triangle", 0.05);
  playTone(base * 2, 0.22, 0.35, "sine", 0.035);
}

function selectVote(vote, celebrate = true) {
  if (!isValidVote(vote)) return;
  stopRadarLoop();
  selectedVote = vote;
  localStorage.setItem("nuevoKi.vote", vote);
  document.body.dataset.team = vote.toLowerCase();
  voteButtons.forEach((button) => {
    const selected = button.dataset.vote === vote;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  continueButton.disabled = false;
  selectionStatus.textContent = `¡Tu energía se une al Equipo Ki ${vote}!`;
  voteSummary.dataset.vote = vote.toLowerCase();
  voteSummaryLabel.textContent = `Equipo Ki ${vote}`;
  if (celebrate) {
    playVoteSound(vote);
    if (navigator.vibrate) navigator.vibrate([35, 35, 55]);
    if (!reduceMotion.matches) launchConfetti(vote);
  }
}

function launchConfetti(vote) {
  const context = confettiCanvas.getContext("2d");
  if (!context) return;
  const ratio = window.devicePixelRatio || 1;
  const width = window.innerWidth;
  const height = window.innerHeight;
  confettiCanvas.width = width * ratio;
  confettiCanvas.height = height * ratio;
  confettiCanvas.style.width = `${width}px`;
  confettiCanvas.style.height = `${height}px`;
  context.scale(ratio, ratio);
  const colors = vote === "Azul" ? ["#4aaee8", "#9bd9f4", "#f6b51b", "#fff"] : ["#ee7fa1", "#f7bed0", "#f6b51b", "#fff"];
  const pieces = Array.from({ length: 72 }, () => ({
    x: width / 2 + (Math.random() - 0.5) * 100, y: height * 0.52,
    vx: (Math.random() - 0.5) * 10, vy: -7 - Math.random() * 8,
    gravity: 0.18 + Math.random() * 0.1, rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.25, size: 5 + Math.random() * 7,
    color: colors[Math.floor(Math.random() * colors.length)],
  }));
  const started = performance.now();
  function frame(now) {
    context.clearRect(0, 0, width, height);
    pieces.forEach((piece) => {
      piece.x += piece.vx; piece.vy += piece.gravity; piece.y += piece.vy; piece.rotation += piece.spin;
      context.save(); context.translate(piece.x, piece.y); context.rotate(piece.rotation); context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * 0.65); context.restore();
    });
    if (now - started < 1900) requestAnimationFrame(frame); else context.clearRect(0, 0, width, height);
  }
  requestAnimationFrame(frame);
}

function updateCountdown() {
  const countdown = getCountdown();
  document.querySelector("#countdown-values").hidden = countdown.ended;
  document.querySelector("#countdown-ended").hidden = !countdown.ended;
  if (countdown.ended) return;
  document.querySelector("#days").textContent = String(countdown.days).padStart(2, "0");
  document.querySelector("#hours").textContent = String(countdown.hours).padStart(2, "0");
  document.querySelector("#minutes").textContent = String(countdown.minutes).padStart(2, "0");
  document.querySelector("#seconds").textContent = String(countdown.seconds).padStart(2, "0");
}

trackButton.addEventListener("click", () => {
  getAudioContext(); playScanSound(); trackButton.disabled = true;
  trackButton.querySelector("span").textContent = "Localizando energía…";
  setTimeout(() => {
    trackButton.disabled = false; trackButton.querySelector("span").textContent = "Rastrear Ki"; showScreen(2);
  }, reduceMotion.matches ? 100 : 950);
});

soundButton.addEventListener("click", () => {
  setMuted(!muted);
  if (!muted) {
    getAudioContext();
    playSweep(620, 1080, 0, 0.16, 0.035);
    playTone(1320, 0.13, 0.1, "sine", 0.025);
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopRadarLoop();
  else if (currentStep === 2 && !selectedVote) startRadarLoop();
});

voteButtons.forEach((button) => button.addEventListener("click", () => selectVote(button.dataset.vote)));
continueButton.addEventListener("click", () => {
  if (!selectedVote) return;
  playTone(740, 0, 0.18, "triangle", 0.04); playTone(980, 0.12, 0.26, "sine", 0.035); showScreen(3);
  setTimeout(() => nameInput.focus(), reduceMotion.matches ? 0 : 500);
});
document.querySelector("#change-vote").addEventListener("click", () => showScreen(2));
nameInput.addEventListener("input", () => { nameInput.removeAttribute("aria-invalid"); nameError.textContent = ""; });
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = cleanName(nameInput.value);
  if (!isValidName(name)) {
    nameInput.setAttribute("aria-invalid", "true"); nameError.textContent = "Escribe un nombre de al menos 2 caracteres."; nameInput.focus(); return;
  }
  if (!selectedVote) { showScreen(2); return; }
  nameInput.value = name; playTone(780, 0, 0.18, "sine", 0.04); playTone(1040, 0.12, 0.32, "triangle", 0.035);
  window.location.href = buildWhatsAppUrl(name, selectedVote);
});

setMuted(muted);
if (selectedVote) selectVote(selectedVote, false);
updateCountdown();
setInterval(updateCountdown, 1000);
