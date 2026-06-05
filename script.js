const timeDisplay = document.getElementById('timeDisplay');
const ringProgress = document.getElementById('ringProgress');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const statusText = document.getElementById('statusText');
const presetButtons = document.querySelectorAll('.preset');

const FULL_DASH_ARRAY = 339.292;
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioCtx = AudioContextClass ? new AudioContextClass() : null;

function playTone(frequency, duration = 0.2, volume = 0.2) {
  if (!audioCtx) return;
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = frequency;
  gainNode.gain.value = volume;
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  oscillator.start();
  oscillator.stop(audioCtx.currentTime + duration);
}

function playAlarm() {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  playTone(880, 0.12, 0.24);
  setTimeout(() => playTone(660, 0.14, 0.22), 140);
  setTimeout(() => playTone(1040, 0.18, 0.18), 320);
}

let totalSeconds = 25 * 60;
let remainingSeconds = totalSeconds;
let timer = null;
let running = false;
let currentMode = '工作 25 分';

function formatTime(seconds) {
  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function updateDisplay() {
  timeDisplay.textContent = formatTime(remainingSeconds);
  const progress = remainingSeconds / totalSeconds;
  ringProgress.style.strokeDashoffset = FULL_DASH_ARRAY * progress;
}

function setMode(minutes, label) {
  totalSeconds = minutes * 60;
  remainingSeconds = totalSeconds;
  currentMode = label;
  statusText.textContent = `準備開始：${label}`;
  updateDisplay();
}

function startTimer() {
  if (running) return;
  if (remainingSeconds <= 0) {
    remainingSeconds = totalSeconds;
  }
  running = true;
  statusText.textContent = `正在進行：${currentMode}`;
  timer = setInterval(() => {
    if (remainingSeconds <= 0) {
      clearInterval(timer);
      running = false;
      statusText.textContent = `完成！請休息一下`;
      playAlarm();
      return;
    }
    remainingSeconds -= 1;
    updateDisplay();
  }, 1000);
}

function pauseTimer() {
  if (!running) return;
  clearInterval(timer);
  running = false;
  statusText.textContent = `已暫停：${currentMode}`;
}

function resetTimer() {
  clearInterval(timer);
  running = false;
  remainingSeconds = totalSeconds;
  statusText.textContent = `已重置：${currentMode}`;
  updateDisplay();
}

startBtn.addEventListener('click', startTimer);
pauseBtn.addEventListener('click', pauseTimer);
resetBtn.addEventListener('click', resetTimer);

presetButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const minutes = Number(button.dataset.minutes);
    const label = button.textContent;
    clearInterval(timer);
    running = false;
    setMode(minutes, label);
  });
});

updateDisplay();
statusText.textContent = `選擇一個模式後開始計時`;
