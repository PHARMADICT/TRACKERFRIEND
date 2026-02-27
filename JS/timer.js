/* timer.js — shift countdown + alarm polling */
'use strict';

let _shiftTimer  = null;
let _clockTimer  = null;
let _alarmPoll   = null;

const DAYS   = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

function pad2(n) { return String(n).padStart(2, '0'); }
function fmtTime(d) { return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
function fmtDate(d) { return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; }
function toMins(s)  { if (!s) return null; const [h, m] = s.split(':').map(Number); return h * 60 + m; }

/* ── Update the live timer digits on widget back ── */
function updateTimerDisplay() {
  const { S } = window.AppState;
  if (!S.actualStart) return;

  const cfg          = S.cfg || {};
  const shiftSecs    = (cfg.hours || 8) * 3600;
  const elapsed      = Math.floor((Date.now() - new Date(S.actualStart)) / 1000);
  const remaining    = Math.max(0, shiftSecs - elapsed);

  const h = Math.floor(remaining / 3600);
  const m = Math.floor((remaining % 3600) / 60);
  const sec = remaining % 60;

  const hEl = document.getElementById('tmr-h');
  const mEl = document.getElementById('tmr-m');
  const sEl = document.getElementById('tmr-s');
  if (hEl) hEl.textContent = pad2(h);
  if (mEl) mEl.textContent = pad2(m);
  if (sEl) sEl.textContent = pad2(sec);

  // Urgent flash when < 5 min
  [hEl, mEl, sEl].forEach(el => {
    if (!el) return;
    el.closest('.timer-box')?.classList.toggle('urgent', remaining < 300 && remaining > 0);
  });

  if (remaining === 0) {
    window.AppTimer.onShiftComplete();
  }
}

/* ── Countdown chip on widget front ── */
function updateCountdownChip() {
  const { S } = window.AppState;
  const el = document.getElementById('wf-cd');
  const chipIco = document.getElementById('wf-cd-chip')?.firstElementChild;
  if (!el) return;

  if (S.active && S.actualStart) {
    const m = Math.floor((Date.now() - new Date(S.actualStart)) / 60000);
    el.textContent = m < 60 ? `${m}m elapsed` : `${Math.floor(m/60)}h ${pad2(m%60)}m`;
    if (chipIco) chipIco.textContent = '⏳';
    return;
  }
  if (!S.shiftStart) { el.textContent = '—'; return; }
  const curMins = new Date().getHours() * 60 + new Date().getMinutes();
  const shMins  = toMins(S.shiftStart);
  if (shMins === null) return;
  let diff = shMins - curMins;
  if (diff < 0) diff += 1440;
  el.textContent = diff === 0 ? 'NOW!' : diff < 60 ? `in ${diff}m` : `in ${Math.floor(diff/60)}h ${diff%60}m`;
  if (chipIco) chipIco.textContent = '⏱';
}

/* ── Alarm check (runs every 60s) ── */
function checkAlarm() {
  const { S, saveState } = window.AppState;
  if (!S.shiftStart || S.active || S.finished) return;
  const cfg = S.cfg || {};
  const now  = new Date();
  const cur  = now.getHours() * 60 + now.getMinutes();
  const sh   = toMins(S.shiftStart);
  if (sh === null) return;
  const diff = sh - cur;

  if (diff === 0 && !S.alarmFired && cfg.alarm !== false) {
    window.AppTimer.vibrate([800, 200, 800, 200, 800]);
    S.alarmFired = true; saveState();
    window.AppTimer.showAlarmBanner(`⏰ SHIFT STARTS NOW! (${S.shiftStart})`);
  } else if (diff === 15 && !S.alarm15Fired && cfg.warn15 !== false) {
    window.AppTimer.vibrate([400, 150, 400]);
    S.alarm15Fired = true; saveState();
    window.AppTimer.showAlarmBanner(`⚠️ Shift in 15 minutes (${S.shiftStart})`);
  }
}

/* ── Public start/stop ── */
function startShiftTimer() {
  stopShiftTimer();
  updateTimerDisplay();
  _shiftTimer = setInterval(updateTimerDisplay, 1000);
}
function stopShiftTimer() {
  if (_shiftTimer) { clearInterval(_shiftTimer); _shiftTimer = null; }
}

function startClockTimer() {
  if (_clockTimer) clearInterval(_clockTimer);
  _clockTimer = setInterval(() => {
    updateCountdownChip();
    const hEl = document.getElementById('hdr-day');
    const dEl = document.getElementById('hdr-date');
    const now = new Date();
    if (hEl) hEl.textContent = DAYS[now.getDay()];
    if (dEl) dEl.textContent = fmtDate(now);
  }, 30000);
  updateCountdownChip();
}

function startAlarmPoll() {
  if (_alarmPoll) clearInterval(_alarmPoll);
  _alarmPoll = setInterval(checkAlarm, 60000);
}

let _alarmTimeout = null;
function showAlarmBanner(msg) {
  const el = document.getElementById('alarm');
  const sub = document.getElementById('alarm-sub');
  if (!el) return;
  if (sub) sub.textContent = msg;
  el.classList.add('show');
  clearTimeout(_alarmTimeout);
  _alarmTimeout = setTimeout(() => el.classList.remove('show'), 5500);
}

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

function onShiftComplete() {
  vibrate([600, 200, 600, 200, 600]);
  showAlarmBanner('⏰ 8-hour shift complete! Time to log off.');
  const btn = document.getElementById('wb-key-btn');
  if (btn && btn.dataset.state !== 'done') {
    btn.textContent = '⏰ SHIFT TIME IS UP!';
    btn.className = 'wb-key-btn left';
  }
  stopShiftTimer();
}

// Exports
window.AppTimer = {
  startShiftTimer, stopShiftTimer,
  startClockTimer, startAlarmPoll,
  showAlarmBanner, vibrate,
  updateTimerDisplay, updateCountdownChip,
  onShiftComplete,
  fmtTime, fmtDate, toMins, pad2
};
