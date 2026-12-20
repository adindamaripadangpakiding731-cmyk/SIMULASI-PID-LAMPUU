// Simulasi edukasi kontrol pencahayaan PID (model diskrit sederhana).
// Semua sensor dan aktuator pada proyek ini bersifat virtual.

const el = (id) => document.getElementById(id);
const targetInput = el('targetLux');
const ambientInput = el('ambientLux');
const kpInput = el('kp'), kiInput = el('ki'), kdInput = el('kd');
const canvas = el('luxChart');
const ctx = canvas.getContext('2d');

let running = false;
let timer = null;
let target = Number(targetInput.value);
let ambient = Number(ambientInput.value);
let lamp = 0;                 // output lampu 0..100%
let measured = ambient;
let integral = 0;
let previousError = target - measured;
let elapsed = 0;
let history = [];
let disturbance = 0;

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const gains = () => ({
  kp: Math.max(0, Number(kpInput.value) || 0),
  ki: Math.max(0, Number(kiInput.value) || 0),
  kd: Math.max(0, Number(kdInput.value) || 0)
});

function updateReadouts() {
  const error = target - measured;
  el('targetValue').textContent = target;
  el('ambientValue').textContent = ambient;
  el('targetMetric').textContent = Math.round(target);
  el('measuredLux').textContent = Math.round(measured);
  el('lampOutput').textContent = Math.round(lamp);
  el('errorValue').textContent = Math.round(error);
  el('outputBar').style.width = `${lamp}%`;
  el('lampState').textContent = lamp > 65 ? 'Lampu terang' : lamp > 15 ? 'Lampu sedang' : 'Lampu redup';
  // Visual glow mengikuti output lampu, bukan nilai lux lingkungan.
  el('room').style.setProperty('--glow', (lamp / 100 * 0.65).toFixed(2));
}

function setStatus(label, state) {
  const badge = el('systemBadge');
  badge.textContent = label;
  badge.className = `status-badge ${state}`;
}

function drawChart() {
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(300, Math.floor(rect.width * dpr));
  canvas.height = Math.floor(260 * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const w = rect.width, h = 260;
  const left = 42, right = 14, top = 14, bottom = 30;
  const plotW = w - left - right, plotH = h - top - bottom;
  ctx.clearRect(0, 0, w, h);

  const maxLux = Math.max(1000, target * 1.2, ambient + disturbance + 200);
  ctx.font = '10px Arial';
  ctx.fillStyle = '#64748b';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = top + plotH * i / 4;
    const value = Math.round(maxLux * (4 - i) / 4);
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(w - right, y); ctx.stroke();
    ctx.fillText(value, 5, y + 3);
  }
  for (let i = 0; i <= 5; i++) {
    const x = left + plotW * i / 5;
    ctx.fillText(`${Math.round(elapsed * i / 5)}s`, x - 8, h - 8);
  }
  const yFor = value => top + plotH * (1 - clamp(value, 0, maxLux) / maxLux);
  const xFor = index => left + plotW * index / Math.max(1, 99);

  // Garis target
  ctx.setLineDash([6, 4]); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(left, yFor(target)); ctx.lineTo(w - right, yFor(target)); ctx.stroke();
  ctx.setLineDash([]);

  // Data lux aktual
  if (history.length > 1) {
    ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.5; ctx.beginPath();
    history.forEach((point, i) => {
      const x = left + plotW * i / 99;
      if (i === 0) ctx.moveTo(x, yFor(point)); else ctx.lineTo(x, yFor(point));
    });
    ctx.stroke();
  }
}

function tick() {
  const dt = 0.2;
  const { kp, ki, kd } = gains();
  const error = target - measured;
  const derivative = (error - previousError) / dt;

  // PID dengan anti-windup sederhana: integral dibatasi.
  const candidateIntegral = clamp(integral + error * dt, -1500, 1500);
  const rawOutput = kp * error + ki * candidateIntegral + kd * derivative;
  const nextLamp = clamp(rawOutput, 0, 100);

  // Integral diterima jika output belum jenuh atau error membantu keluar dari saturasi.
  if ((rawOutput >= 0 && rawOutput <= 100) ||
      (rawOutput > 100 && error < 0) || (rawOutput < 0 && error > 0)) {
    integral = candidateIntegral;
  }

  lamp = nextLamp;
  // Model ruangan: lampu maksimum memberi tambahan sekitar 700 lux.
  // Respons orde satu membuat perubahan lux tidak instan.
  const desiredLux = ambient + disturbance + lamp * 7;
  measured += (desiredLux - measured) * 0.18;
  measured = Math.max(0, measured);

  previousError = error;
  elapsed = Math.round((elapsed + dt) * 10) / 10;
  history.push(measured);
  if (history.length > 100) history.shift();

  updateReadouts();
  drawChart();
}

function start() {
  if (running) return;
  running = true;
  setStatus('Berjalan', 'running');
  el('startBtn').disabled = true;
  el('pauseBtn').disabled = false;
  timer = window.setInterval(tick, 200);
}

function pause() {
  if (!running) return;
  running = false;
  window.clearInterval(timer);
  timer = null;
  setStatus('Dijeda', 'paused');
  el('startBtn').disabled = false;
  el('pauseBtn').disabled = true;
}

function reset() {
  pause();
  target = Number(targetInput.value);
  ambient = Number(ambientInput.value);
  lamp = 0;
  measured = ambient;
  integral = 0;
  previousError = target - measured;
  elapsed = 0;
  disturbance = 0;
  history = [measured];
  setStatus('Berhenti', 'idle');
  updateReadouts();
  drawChart();
}

targetInput.addEventListener('input', () => {
  target = Number(targetInput.value);
  previousError = target - measured;
  updateReadouts(); drawChart();
});
ambientInput.addEventListener('input', () => {
  ambient = Number(ambientInput.value);
  updateReadouts();
});
el('startBtn').addEventListener('click', start);
el('pauseBtn').addEventListener('click', pause);
el('resetBtn').addEventListener('click', reset);
el('disturbBtn').addEventListener('click', () => {
  disturbance = clamp(disturbance + 150, 0, 600);
  // Gangguan tambahan dikurangi perlahan agar terlihat sebagai perubahan lingkungan.
  updateReadouts();
  if (!running) {
    measured += 25;
    history.push(measured);
    if (history.length > 100) history.shift();
    updateReadouts(); drawChart();
  }
});
window.addEventListener('resize', drawChart);

reset();
