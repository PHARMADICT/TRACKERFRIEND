/* checklist.js — render + interact with the task list */
'use strict';

function esc(s) {
  if (!s) return '';
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function taskHTML(t) {
  const dc = t.done ? 'done' : '';
  const rc = t.req  ? 'req'  : '';
  let extra = '';
  if (t.type === 'temp' && !t.done) {
    extra = `<div class="temp-wrap" onclick="event.stopPropagation()">
      <div class="temp-col">
        <input type="number" class="tinp${t.ti ? ' filled' : ''}"
          value="${t.ti || ''}" placeholder="°C" step="0.1"
          oninput="AppChecklist.setTemp('${t.id}','i',this.value)">
        <div class="tlbl">Inside</div>
      </div>
      <div class="temp-col">
        <input type="number" class="tinp${t.to ? ' filled' : ''}"
          value="${t.to || ''}" placeholder="°C" step="0.1"
          oninput="AppChecklist.setTemp('${t.id}','o',this.value)">
        <div class="tlbl">Outside</div>
      </div>
    </div>`;
  }
  const tempInfo = (t.done && t.type === 'temp' && t.ti) ? ` · ${t.ti}°C / ${t.to}°C` : '';
  return `<div class="task ${dc} ${rc}" id="tw-${t.id}" onclick="AppChecklist.toggleTask('${t.id}')">
    <div class="tcb">${t.done ? '✓' : ''}</div>
    <div class="tbody">
      <div class="tname">${esc(t.name)}</div>
      ${t.done && t.at ? `<div class="tat">✓ ${t.at}${tempInfo}</div>` : ''}
      ${extra}
    </div>
    ${t.req ? '<div class="rdot"></div>' : ''}
  </div>`;
}

function renderChecklist() {
  const { S } = window.AppState;
  const c = document.getElementById('cl-container');
  if (!c) return;
  const groups = [...new Set(S.tasks.map(t => t.grp))];
  let html = '';
  groups.forEach(g => {
    html += `<div class="grp-lbl">${esc(g)}</div>`;
    S.tasks.filter(t => t.grp === g).forEach(t => { html += taskHTML(t); });
  });
  c.innerHTML = html;
  updateProgress();
}

function updateProgress() {
  const { S } = window.AppState;
  const done = S.tasks.filter(t => t.done).length;
  const el = document.getElementById('cl-prog');
  if (el) {
    el.textContent  = `${done}/${S.tasks.length}`;
    el.className    = done === S.tasks.length ? 'sbadge ok' : 'sbadge';
  }
  window.AppUI.updateFinishButton();
}

function toggleTask(id) {
  const { S, saveState } = window.AppState;
  const { fmtTime } = window.AppTimer;
  if (S.finished) return;
  const t = S.tasks.find(x => x.id === id);
  if (!t || t.type === 'temp') {
    if (t?.type === 'temp') window.AppUI.toast('Fill both temperature values to complete');
    return;
  }
  t.done = !t.done;
  t.at   = t.done ? fmtTime(new Date()) : null;
  window.AppTimer.vibrate([30]);
  saveState();
  renderChecklist();
  const el = document.getElementById('tw-' + id);
  if (el) { el.classList.add('popped'); setTimeout(() => el.classList.remove('popped'), 320); }
}

function setTemp(id, field, val) {
  const { S, saveState } = window.AppState;
  const { fmtTime } = window.AppTimer;
  const t = S.tasks.find(x => x.id === id);
  if (!t) return;
  if (field === 'i') t.ti = val; else t.to = val;
  if (t.ti && t.to && !t.done) {
    t.done = true;
    t.at   = fmtTime(new Date());
    window.AppTimer.vibrate([40]);
    window.AppUI.toast(`🌡️ Temp: ${t.ti}°C inside, ${t.to}°C outside`);
    saveState(); renderChecklist();
  } else {
    t.done = !!(t.ti && t.to);
    if (!t.done) t.at = null;
    saveState(); updateProgress();
  }
}

window.AppChecklist = { renderChecklist, toggleTask, setTemp, updateProgress, esc };
