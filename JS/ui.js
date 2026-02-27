/* ui.js — all UI rendering, navigation, interactions */
'use strict';

const DAYS   = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const { esc } = window.AppChecklist;

/* ── NAV ── */
function go(scr) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nb').forEach(n => n.classList.remove('on'));
  document.getElementById('scr-' + scr)?.classList.add('active');
  document.getElementById('nav-' + scr)?.classList.add('on');
  if (scr === 'history')  renderHistory();
  if (scr === 'settings') renderSettings();
}

/* ── HEADER ── */
function renderHeader() {
  const n = new Date();
  const hd = document.getElementById('hdr-day');
  const hdate = document.getElementById('hdr-date');
  if (hd) hd.textContent = DAYS[n.getDay()];
  if (hdate) hdate.textContent = `${n.getDate()} ${MONTHS[n.getMonth()]} ${n.getFullYear()}`;
}

/* ── WIDGET FLIP ── */
function flipWidget(toBack) {
  const front = document.getElementById('face-front');
  const back  = document.getElementById('face-back');
  if (!front || !back) return;
  if (toBack) {
    front.classList.add('flipped');
    back.classList.add('flipped');
  } else {
    front.classList.remove('flipped');
    back.classList.remove('flipped');
  }
}

function renderWidget() {
  const { S } = window.AppState;
  const badge  = document.getElementById('wf-badge');
  const timeEl = document.getElementById('wf-time');
  const typeEl = document.getElementById('wf-type');
  const btn    = document.getElementById('btn-start');
  const bIco   = document.getElementById('btn-start-ico');
  const bTxt   = document.getElementById('btn-start-txt');

  // Time display
  if (S.shiftStart && S.shiftEnd)  timeEl.textContent = `${S.shiftStart} → ${S.shiftEnd}`;
  else if (S.shiftStart)           timeEl.textContent = `${S.shiftStart} → ??:??`;
  else                             timeEl.textContent = '— : —';
  timeEl.className = S.shiftStart ? 'wf-time' : 'wf-time empty';

  typeEl.textContent = shiftLabel(S.shiftStart);
  document.getElementById('wf-staff').textContent = S.staff.length ? S.staff.join(', ') : 'No staff set';

  // Badge + button state
  if (S.finished) {
    badge.textContent = '✓ DONE'; badge.className = 'wf-badge done';
    bIco.textContent = '✓'; bTxt.textContent = 'VIEW SUMMARY'; btn.className = 'btn-start glass';
  } else if (S.active) {
    badge.textContent = '● LIVE'; badge.className = 'wf-badge live';
    const m = S.actualStart ? Math.floor((Date.now() - new Date(S.actualStart)) / 60000) : 0;
    bIco.textContent = '⏳'; bTxt.textContent = `ON SHIFT  ${m}m elapsed`; btn.className = 'btn-start glass';
  } else {
    badge.textContent = 'NOT STARTED'; badge.className = 'wf-badge';
    bIco.textContent = '▶'; bTxt.textContent = 'START SHIFT'; btn.className = 'btn-start';
  }

  // Sync time inputs
  if (S.shiftStart) document.getElementById('in-start').value = S.shiftStart;
  if (S.shiftEnd)   document.getElementById('in-end').value   = S.shiftEnd;

  window.AppTimer.updateCountdownChip();
}

function shiftLabel(t) {
  const m = window.AppTimer.toMins(t);
  if (m === null) return 'Set your shift times below ↓';
  if (m < 600)   return '🌅 Morning Shift';
  if (m < 780)   return '☀️ Late Morning Shift';
  if (m < 1020)  return '🌤 Afternoon Shift';
  if (m < 1200)  return '🌆 Evening Shift';
  return '🌙 Night Shift';
}

/* ── WIDGET BACK — Name + animated words ── */
function renderWidgetBack() {
  const { S } = window.AppState;
  const cfg = S.cfg || {};
  const nameEl = document.getElementById('wb-name');
  const actEl  = document.getElementById('wb-action');
  if (nameEl) nameEl.textContent = (cfg.name || 'PHARMACIST').toUpperCase() + '!!';
  if (actEl) {
    const words = (cfg.msg || 'TAKE THE KEY!!').toUpperCase().split(' ');
    actEl.innerHTML = words.map(w => `<span class="wb-word">${esc(w)}</span>`).join(' ');
  }
}

/* ── KEY BUTTON (on widget back) ── */
function keyDone() {
  const { S, saveState } = window.AppState;
  const { fmtTime } = window.AppTimer;
  const btn = document.getElementById('wb-key-btn');
  if (!btn) return;
  if (btn.dataset.state === 'keyleft') {
    btn.textContent = '✅ KEY LEFT — SHIFT SECURE';
    btn.className   = 'wb-key-btn left';
    btn.dataset.state = 'done';
    window.AppTimer.vibrate([200, 100, 200]);
    toast('✅ Key left — noted!');
    // auto-check "Take Key"
    const t = S.tasks.find(x => x.name === 'Take Key');
    if (t && !t.done) { t.done = true; t.at = fmtTime(new Date()); saveState(); window.AppChecklist.renderChecklist(); }
  } else if (btn.dataset.state !== 'done') {
    btn.textContent   = '🔑 KEY TAKEN — TAP WHEN YOU LEAVE KEY';
    btn.className     = 'wb-key-btn taken';
    btn.dataset.state = 'keyleft';
    window.AppTimer.vibrate([300]);
    toast('🔑 Key taken — tap again when leaving');
    // auto-check "Take Key"
    const t = S.tasks.find(x => x.name === 'Take Key');
    if (t && !t.done) { t.done = true; t.at = fmtTime(new Date()); saveState(); window.AppChecklist.renderChecklist(); }
  }
}

function syncKeyBtn() {
  const { S } = window.AppState;
  const btn = document.getElementById('wb-key-btn');
  if (!btn) return;
  const keyTask = S.tasks.find(x => x.name === 'Take Key');
  if (keyTask?.done) {
    btn.textContent   = '✅ KEY LOGGED';
    btn.className     = 'wb-key-btn left';
    btn.dataset.state = 'done';
  } else {
    btn.textContent   = '✓ KEY TAKEN — LEAVE KEY';
    btn.className     = 'wb-key-btn';
    btn.dataset.state = '';
  }
}

/* ── STAFF ── */
function renderStaff() {
  const { S } = window.AppState;
  document.getElementById('staff-tags').innerHTML = S.staff.map((n, i) =>
    `<div class="stag">${esc(n)}<button class="stag-x" onclick="AppUI.rmStaff(${i})">×</button></div>`
  ).join('');
}
function addStaff() {
  const { S, saveState } = window.AppState;
  const f = document.getElementById('staff-field');
  const n = f.value.trim(); if (!n) return;
  if (S.staff.includes(n)) { toast('Already added'); return; }
  S.staff.push(n); f.value = '';
  saveState(); renderStaff(); renderWidget(); updateFinishButton();
}
function rmStaff(i) {
  const { S, saveState } = window.AppState;
  S.staff.splice(i, 1); saveState(); renderStaff(); renderWidget(); updateFinishButton();
}
function staffKey(e) { if (e.key === 'Enter') { e.preventDefault(); addStaff(); } }

/* ── TIME INPUTS ── */
function onTimeChange() {
  const { S, saveState } = window.AppState;
  S.shiftStart   = document.getElementById('in-start').value || null;
  S.shiftEnd     = document.getElementById('in-end').value   || null;
  S.alarmFired   = false;
  S.alarm15Fired = false;
  saveState(); renderWidget();
}

/* ── START SHIFT ── */
function handleStart() {
  const { S, saveState } = window.AppState;
  const { fmtTime, startShiftTimer, vibrate } = window.AppTimer;

  if (S.finished) { renderSummary(S.history[0]); go('summary'); return; }
  if (S.active)   { toast('Shift already started at ' + fmtTime(new Date(S.actualStart))); return; }

  S.active      = true;
  S.actualStart = new Date().toISOString();
  S.alarmFired  = true;

  vibrate([800, 200, 800, 200, 800]); // 3 long vibrations
  toast('✅ Shift started — ' + fmtTime(new Date()));

  setTimeout(() => {
    renderWidgetBack();
    flipWidget(true);
    startShiftTimer();
    syncKeyBtn();
  }, 120);

  saveState(); renderWidget(); updateFinishButton();
}

/* ── FINISH SHIFT ── */
function updateFinishButton() {
  const { S } = window.AppState;
  const r1 = S.active || S.finished;
  const r2 = S.staff.length > 0;
  const r3 = S.tasks.filter(t => t.req).every(t => t.type === 'temp' ? (t.ti && t.to) : t.done);
  const r4 = S.photos.length > 0;

  setReq('r1', r1, 'Shift started');
  setReq('r2', r2, 'Staff name(s)');
  setReq('r3', r3, 'Required tasks completed');
  setReq('r4', r4, 'Proof photo attached');

  const btn = document.getElementById('btn-finish');
  if (!btn) return;
  btn.disabled = !(r1 && r2 && r3 && r4 && !S.finished);
  if (S.finished) {
    btn.textContent    = '✓ SHIFT COMPLETE';
    btn.style.background  = 'linear-gradient(135deg,#6B7280,#9CA3AF)';
    btn.style.boxShadow   = 'none';
  }
}

function setReq(id, met, lbl) {
  const el = document.getElementById(id); if (!el) return;
  el.className = 'req-item' + (met ? ' met' : '');
  el.innerHTML = `<span>${met ? '✓' : '○'}</span>&nbsp;${lbl}`;
}

function finishShift() {
  const { S, saveState } = window.AppState;
  const { fmtTime, pad2, stopShiftTimer, vibrate } = window.AppTimer;
  if (S.finished) return;

  S.finished  = true;
  S.actualEnd = new Date().toISOString();
  stopShiftTimer();

  const as  = S.actualStart ? fmtTime(new Date(S.actualStart)) : '--';
  const ae  = fmtTime(new Date());
  let dur   = '';
  if (S.actualStart) {
    const mins = Math.floor((Date.now() - new Date(S.actualStart)) / 60000);
    dur = `${Math.floor(mins / 60)}h ${pad2(mins % 60)}m`;
  }

  const rec = {
    id:           Date.now() + '',
    date:         new Date().toLocaleDateString('en-GB'),
    dateISO:      new Date().toISOString(),
    shiftStart:   S.shiftStart,
    shiftEnd:     S.shiftEnd,
    actualStart:  S.actualStart,
    actualEnd:    S.actualEnd,
    staff:        [...S.staff],
    tasks:        S.tasks.map(t => ({ ...t })),
    photos:       [...S.photos],
    notes:        S.notes,
    ttLines:      [...(S.ttLines || [])]
  };
  S.history = [rec, ...(S.history || [])];

  // Clock record
  S.clockRecords = [{
    id:             Date.now() + '',
    date:           new Date().toLocaleDateString('en-GB'),
    dayOfWeek:      DAYS[new Date().getDay()],
    scheduledStart: S.shiftStart || '--',
    scheduledEnd:   S.shiftEnd   || '--',
    clockIn:        as,
    clockOut:       ae,
    duration:       dur,
    staff:          [...S.staff]
  }, ...(S.clockRecords || [])];

  saveState(); vibrate([350, 100, 350]);
  toast('✅ Shift complete!');
  setTimeout(() => { renderSummary(rec); go('summary'); }, 600);
}

/* ── PROOF PHOTOS ── */
function renderProof() {
  const { S } = window.AppState;
  const card  = document.getElementById('proof-card');
  const badge = document.getElementById('proof-badge');
  if (!card) return;
  if (S.photos.length > 0) {
    card.classList.add('has');
    document.getElementById('proof-icon').textContent  = '✅';
    document.getElementById('proof-title').textContent = `${S.photos.length} photo(s) attached`;
    document.getElementById('proof-sub').textContent   = 'Tap to add more';
    badge.textContent = '✅ DONE'; badge.className = 'sbadge ok';
  } else {
    card.classList.remove('has');
    document.getElementById('proof-icon').textContent  = '📷';
    document.getElementById('proof-title').textContent = 'Upload Proof Photo';
    document.getElementById('proof-sub').textContent   = 'Handover sheet · Key sign · Temp chart';
    badge.textContent = 'REQUIRED'; badge.className = 'sbadge';
  }
  document.getElementById('thumbs').innerHTML = S.photos.map((p, i) => `
    <div class="thumb-w">
      <img src="${p}" class="thumb" alt="Proof ${i+1}">
      <button class="thumb-rm" onclick="AppUI.rmPhoto(${i})">×</button>
    </div>`).join('');
}
function pickPhoto() { document.getElementById('photo-input').click(); }
function onPhotos(e) {
  const { S, saveState } = window.AppState;
  [...e.target.files].forEach(f => {
    const r = new FileReader();
    r.onload = ev => { S.photos.push(ev.target.result); saveState(); renderProof(); updateFinishButton(); };
    r.readAsDataURL(f);
  });
  e.target.value = '';
}
function rmPhoto(i) {
  const { S, saveState } = window.AppState;
  S.photos.splice(i, 1); saveState(); renderProof(); updateFinishButton();
}

/* ── SUMMARY ── */
function renderSummary(rec) {
  if (!rec) return;
  const { fmtTime, pad2 } = window.AppTimer;
  const as = rec.actualStart ? fmtTime(new Date(rec.actualStart)) : '--';
  const ae = rec.actualEnd   ? fmtTime(new Date(rec.actualEnd))   : '--';
  let dur = '';
  if (rec.actualStart && rec.actualEnd) {
    const mins = Math.floor((new Date(rec.actualEnd) - new Date(rec.actualStart)) / 60000);
    dur = `${Math.floor(mins / 60)}h ${pad2(mins % 60)}m`;
  }
  const ttHtml = (rec.ttLines || []).length ? `
    <div class="sum-card">
      <div class="sum-ct">📋 Timetable</div>
      ${(rec.ttLines || []).slice(0,6).map(l => `<div style="font-family:var(--fm);font-size:12px;color:var(--t2);background:var(--surf2);padding:5px 8px;border-radius:7px;margin-bottom:4px">${esc(l)}</div>`).join('')}
    </div>` : '';

  document.getElementById('sum-content').innerHTML = `
    <div class="sum-hero">
      <div style="font-size:52px;margin-bottom:8px">✅</div>
      <div class="sum-t">Shift Complete!</div>
      <div class="sum-s">${rec.date} · Boots Pharmacy</div>
    </div>
    ${ttHtml}
    <div class="sum-card">
      <div class="sum-ct">⏱ Shift Times</div>
      <div class="sum-row"><span class="sum-lbl">Scheduled</span><span class="sum-val">${rec.shiftStart||'--'} → ${rec.shiftEnd||'--'}</span></div>
      <div class="sum-row"><span class="sum-lbl">Clocked In</span><span class="sum-val" style="color:var(--p);font-weight:800">${as}</span></div>
      <div class="sum-row"><span class="sum-lbl">Clocked Out</span><span class="sum-val" style="color:var(--p);font-weight:800">${ae}</span></div>
      ${dur ? `<div class="sum-row"><span class="sum-lbl">Duration</span><span class="sum-val" style="color:var(--ok);font-weight:800">${dur}</span></div>` : ''}
    </div>
    <div class="sum-card">
      <div class="sum-ct">👥 Staff</div>
      <div style="font-size:15px;font-weight:700;color:var(--t1)">${rec.staff?.join(', ') || 'Not recorded'}</div>
    </div>
    <div class="sum-card">
      <div class="sum-ct">✅ Checklist</div>
      ${rec.tasks.map(t => `<div class="sum-task">
        <span style="font-size:16px">${t.done ? '✅' : '○'}</span>
        <span style="flex:1;${!t.done ? 'color:var(--t3)' : ''}">${esc(t.name)}${t.type==='temp'&&t.ti?` (${t.ti}°C / ${t.to}°C)`:''}</span>
        ${t.at ? `<span style="font-size:11px;color:var(--t3)">${t.at}</span>` : ''}
      </div>`).join('')}
    </div>
    ${rec.notes ? `<div class="sum-card"><div class="sum-ct">📝 Notes</div><div style="font-size:14px;color:var(--t2)">${esc(rec.notes)}</div></div>` : ''}
    ${rec.photos?.length ? `<div class="sum-card"><div class="sum-ct">📷 Proof (${rec.photos.length})</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">${rec.photos.map(p=>`<img src="${p}" style="width:78px;height:78px;border-radius:10px;object-fit:cover;border:2.5px solid var(--ok)">`).join('')}</div>
    </div>` : ''}
    <button class="btn-share" onclick="AppUI.shareSum()">📤 Share Summary</button>
    <button class="btn-ns" onclick="AppUI.newShift()">↺ Start New Shift</button>
    <div style="height:8px"></div>`;
}

function shareSum() {
  const { S } = window.AppState;
  const { fmtTime } = window.AppTimer;
  const rec = S.history[0]; if (!rec) return;
  const as = rec.actualStart ? fmtTime(new Date(rec.actualStart)) : '--';
  const ae = rec.actualEnd   ? fmtTime(new Date(rec.actualEnd))   : '--';
  const text = `📋 BOOTS PHARMACY — SHIFT LOG\n${'─'.repeat(32)}\n📅 ${rec.date}\n⏰ ${rec.shiftStart||'--'} → ${rec.shiftEnd||'--'} (${as} → ${ae})\n👥 ${rec.staff?.join(', ')||'N/A'}\n\n${rec.tasks.map(t=>`${t.done?'✅':'○'} ${t.name}`).join('\n')}\n📷 ${rec.photos?.length||0} proof photo(s)${rec.notes?`\n📝 ${rec.notes}`:''}`;
  if (navigator.share) navigator.share({ title:'Shift Log', text }).catch(()=>{});
  else navigator.clipboard.writeText(text).then(() => toast('✅ Copied!')).catch(() => toast('Use Share button'));
}

function newShift() {
  const { resetShiftState, saveState } = window.AppState;
  if (!confirm('Start a fresh shift? Checklist will reset.')) return;
  resetShiftState(); saveState();
  const notesEl = document.getElementById('notes-ta');
  if (notesEl) notesEl.value = '';
  const bf = document.getElementById('btn-finish');
  if (bf) { bf.style.background = ''; bf.style.boxShadow = ''; bf.textContent = '✓ FINISH SHIFT & GENERATE SUMMARY'; }
  flipWidget(false);
  window.AppTimer.stopShiftTimer();
  renderAll(); go('home'); toast('✅ Ready for new shift!');
}

/* ── HISTORY ── */
function renderHistory() {
  const { S } = window.AppState;
  const { fmtTime } = window.AppTimer;
  const c = document.getElementById('hist-list'); if (!c) return;
  if (!S.history?.length) {
    c.innerHTML = `<div class="empty-state"><div class="empty-ico">📋</div><div class="empty-t">No shifts yet</div><div class="empty-s">Completed shifts will appear here</div></div>`;
    return;
  }
  c.innerHTML = S.history.map(rec => {
    const as   = rec.actualStart ? fmtTime(new Date(rec.actualStart)) : '--';
    const ae   = rec.actualEnd   ? fmtTime(new Date(rec.actualEnd))   : '--';
    const done = rec.tasks.filter(t => t.done).length;
    return `<div class="hist-item" onclick="AppUI.viewHist('${rec.id}')">
      <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:5px">
        <div class="hist-d">${rec.date}</div>
        <div class="hist-badge">✓ DONE</div>
      </div>
      <div class="hist-m">
        <span>⏱ ${as} → ${ae}</span>
        <span>✅ ${done}/${rec.tasks.length}</span>
      </div>
      ${rec.staff?.length ? `<div style="font-size:12px;color:var(--t3);margin-top:5px">👥 ${rec.staff.join(', ')}</div>` : ''}
    </div>`;
  }).join('');
}

function viewHist(id) {
  const { S } = window.AppState;
  const rec = S.history.find(r => r.id === id); if (!rec) return;
  renderSummary(rec); go('summary');
  setTimeout(() => {
    const nb = document.querySelector('.btn-ns');
    if (nb) { nb.onclick = () => go('history'); nb.textContent = '← Back to History'; }
  }, 100);
}

/* ── SETTINGS ── */
function renderSettings() {
  const { S } = window.AppState;
  const { pad2 } = window.AppTimer;
  const cfg = S.cfg || {};

  setInput('cfg-name',  cfg.name  || 'VYSAKH');
  setInput('cfg-hours', cfg.hours || 8);
  setInput('cfg-msg',   cfg.msg   || 'TAKE THE KEY!!');

  setTog('tog-alarm',  cfg.alarm  !== false);
  setTog('tog-warn15', cfg.warn15 !== false);

  // Stats
  document.getElementById('cfg-total').textContent = S.history?.length || 0;
  let totalMins = 0;
  (S.clockRecords || []).forEach(r => {
    if (r.duration) {
      const m = r.duration.match(/(\d+)h\s*(\d+)m/);
      if (m) totalMins += parseInt(m[1]) * 60 + parseInt(m[2]);
    }
  });
  document.getElementById('cfg-hours-total').textContent = `${Math.floor(totalMins/60)}h ${pad2(totalMins%60)}m`;

  renderClockRecords();
  renderCustomTasksList();
}

function setInput(id, val) { const el = document.getElementById(id); if (el) el.value = val; }
function setTog(id, on) {
  const el = document.getElementById(id); if (!el) return;
  on ? el.classList.add('on') : el.classList.remove('on');
}

function saveCfg() {
  const { S, saveState } = window.AppState;
  if (!S.cfg) S.cfg = {};
  S.cfg.name  = document.getElementById('cfg-name')?.value.trim()  || 'VYSAKH';
  S.cfg.hours = parseInt(document.getElementById('cfg-hours')?.value) || 8;
  S.cfg.msg   = document.getElementById('cfg-msg')?.value.trim()   || 'TAKE THE KEY!!';
  saveState(); toast('✅ Settings saved');
}

function toggleSetting(key) {
  const { S, saveState } = window.AppState;
  if (!S.cfg) S.cfg = {};
  S.cfg[key] = !S.cfg[key];
  setTog('tog-' + key, S.cfg[key]);
  saveState();
}

function renderClockRecords() {
  const { S } = window.AppState;
  const c = document.getElementById('clock-records'); if (!c) return;
  if (!S.clockRecords?.length) {
    c.innerHTML = '<div class="tt-empty">No clock records yet.</div>'; return;
  }
  c.innerHTML = `<div style="overflow-x:auto"><table class="clk-table">
    <thead><tr><th>Date</th><th>In</th><th>Out</th><th>Hours</th></tr></thead>
    <tbody>
      ${S.clockRecords.slice(0, 30).map(r => `<tr>
        <td>${r.date}</td>
        <td class="mono">${r.clockIn}</td>
        <td class="mono">${r.clockOut}</td>
        <td>${r.duration || '--'}</td>
      </tr>`).join('')}
      ${(() => {
        let t = 0;
        S.clockRecords.forEach(r => { if(r.duration){const m=r.duration.match(/(\d+)h\s*(\d+)m/);if(m)t+=parseInt(m[1])*60+parseInt(m[2]);}});
        return `<tr class="total-row"><td>TOTAL</td><td colspan="2">${S.clockRecords.length} shifts</td><td>${Math.floor(t/60)}h ${window.AppTimer.pad2(t%60)}m</td></tr>`;
      })()}
    </tbody></table></div>`;
}

function renderCustomTasksList() {
  const { S } = window.AppState;
  const c = document.getElementById('custom-tasks-list'); if (!c) return;
  if (!S.customTasks?.length) {
    c.innerHTML = '<div style="padding:12px 16px;font-size:13px;color:var(--t4)">No custom tasks yet.</div>'; return;
  }
  c.innerHTML = S.customTasks.map((t, i) => `
    <div class="ctask-row">
      <div class="ctask-name">${esc(t.name)}<div class="ctask-grp">${t.grp}</div></div>
      ${t.req ? '<div class="ctask-req">REQ</div>' : ''}
      <button class="ctask-del" onclick="AppUI.delCustomTask(${i})">×</button>
    </div>`).join('');
}

function addCustomTask() {
  const { S, saveState, defaultTasks } = window.AppState;
  const name = document.getElementById('atf-name')?.value.trim();
  if (!name) { toast('Enter a task name'); return; }
  if (!S.customTasks) S.customTasks = [];
  S.customTasks.push({
    name,
    grp:  document.getElementById('atf-grp')?.value  || 'HANDOVER',
    req:  document.getElementById('atf-req')?.value  === '1'
  });
  document.getElementById('atf-name').value = '';
  S.tasks = defaultTasks(S.customTasks);
  saveState(); renderCustomTasksList(); window.AppChecklist.renderChecklist();
  toast('✅ Custom task added');
}

function delCustomTask(i) {
  const { S, saveState, defaultTasks } = window.AppState;
  S.customTasks.splice(i, 1);
  S.tasks = defaultTasks(S.customTasks);
  saveState(); renderCustomTasksList(); window.AppChecklist.renderChecklist();
  toast('Task removed');
}

function exportData() {
  const { S } = window.AppState;
  const data = JSON.stringify({ history: S.history, clockRecords: S.clockRecords, customTasks: S.customTasks, cfg: S.cfg }, null, 2);
  dl('bootsrx-data-' + new Date().toISOString().split('T')[0] + '.json', data, 'application/json');
  toast('✅ JSON exported');
}
function exportCSV() {
  const { S } = window.AppState;
  let csv = 'Date,Day,Sched In,Sched Out,Clock In,Clock Out,Duration,Staff\n';
  (S.clockRecords || []).forEach(r => {
    csv += `${r.date},${r.dayOfWeek||''},${r.scheduledStart||''},${r.scheduledEnd||''},${r.clockIn||''},${r.clockOut||''},${r.duration||''},"${(r.staff||[]).join('; ')}"\n`;
  });
  dl('clock-records-' + new Date().toISOString().split('T')[0] + '.csv', csv, 'text/csv');
  toast('✅ CSV exported');
}
function dl(name, data, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([data], { type }));
  a.download = name; a.click();
}
function clearAllData() {
  const { S, saveState, defaultTasks } = window.AppState;
  if (!confirm('⚠️ Delete ALL shift data? Cannot be undone.')) return;
  S.history = []; S.clockRecords = []; S.active = false; S.finished = false;
  S.actualStart = null; S.actualEnd = null; S.staff = [];
  S.tasks = defaultTasks(S.customTasks || []);
  S.photos = []; S.notes = ''; S.alarmFired = false; S.alarm15Fired = false;
  saveState(); renderSettings(); renderAll(); go('home'); toast('Data cleared');
}

/* ── TOAST ── */
let _toastT;
function toast(msg) {
  const el = document.getElementById('toast'); if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(_toastT); _toastT = setTimeout(() => el.classList.remove('show'), 2900);
}

/* ── RENDER ALL ── */
function renderAll() {
  renderHeader();
  renderWidget();
  renderStaff();
  window.AppChecklist.renderChecklist();
  renderProof();
  window.AppTimetable.renderTT();
  updateFinishButton();
  const notesEl = document.getElementById('notes-ta');
  const { S } = window.AppState;
  if (notesEl && S.notes) notesEl.value = S.notes;
  if (S.active && !S.finished) {
    renderWidgetBack();
    flipWidget(true);
    window.AppTimer.startShiftTimer();
    syncKeyBtn();
  } else {
    flipWidget(false);
  }
}

function bellTap() {
  const { S } = window.AppState;
  if (!S.shiftStart) { toast('Set a shift start time first'); return; }
  window.AppTimer.vibrate([80, 50, 80]);
  toast(`🔔 Alarm set for ${S.shiftStart}`);
}

window.AppUI = {
  go, renderAll, renderWidget, renderWidgetBack, renderStaff, renderProof,
  renderHistory, renderSummary, renderSettings, renderClockRecords, renderCustomTasksList,
  flipWidget, handleStart, finishShift, updateFinishButton, shareSum, newShift, viewHist,
  addStaff, rmStaff, staffKey, onTimeChange, pickPhoto, onPhotos, rmPhoto,
  keyDone, syncKeyBtn, saveCfg, toggleSetting, addCustomTask, delCustomTask,
  exportData, exportCSV, clearAllData, toast, bellTap
};
