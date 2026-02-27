/* timetable.js — OCR + manual rota entry */
'use strict';

function pickTT() { document.getElementById('tt-input').click(); }

async function onTTUpload(e) {
  const file = e.target.files[0]; if (!file) return;
  const wrap = document.getElementById('ocr-wrap');
  const fill = document.getElementById('ocr-fill');
  const txt  = document.getElementById('ocr-txt');
  wrap.style.display = 'flex';
  try {
    const res = await Tesseract.recognize(file, 'eng', {
      logger: m => {
        if (m.status === 'recognizing text') {
          fill.style.width = (m.progress * 100) + '%';
          txt.textContent  = `Scanning… ${Math.round(m.progress * 100)}%`;
        }
      }
    });
    processTT(res.data.text);
    window.AppUI.toast('✅ Timetable scanned!');
  } catch (err) {
    window.AppUI.toast('OCR failed — use manual entry');
    document.getElementById('manual-area').style.display = 'block';
  } finally {
    wrap.style.display = 'none';
    fill.style.width   = '0';
    e.target.value     = '';
  }
}

function toggleManual() {
  const a = document.getElementById('manual-area');
  a.style.display = a.style.display === 'none' ? 'block' : 'none';
  if (a.style.display === 'block') document.getElementById('manual-ta').focus();
}

function saveManual() {
  const text = document.getElementById('manual-ta').value.trim();
  if (!text) { window.AppUI.toast('Enter timetable text first'); return; }
  processTT(text);
  document.getElementById('manual-area').style.display = 'none';
  window.AppUI.toast('✅ Timetable saved!');
}

function processTT(text) {
  const { S, saveState } = window.AppState;
  S.ttText  = text;
  S.ttLines = text.split('\n').map(l => l.trim()).filter(l => l.length > 1);
  saveState();
  renderTT();
  parseTTShifts();
}

function renderTT() {
  const { S } = window.AppState;
  const { esc } = window.AppChecklist;
  const c = document.getElementById('tt-lines');
  if (!c) return;
  if (!S.ttLines?.length) {
    c.innerHTML = '<div class="tt-empty">No timetable loaded.</div>';
    return;
  }
  const todayAbbr = new Date().toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase();
  c.innerHTML = S.ttLines.map(l => {
    const hi = l.toUpperCase().includes(todayAbbr) ||
               l.toUpperCase().includes('HANDOVER') ||
               l.toUpperCase().includes('TODAY');
    return `<div class="ttl${hi ? ' hi' : ''}">${esc(l)}</div>`;
  }).join('');
}

function parseTTShifts() {
  const { S } = window.AppState;
  const { esc } = window.AppChecklist;
  const c = document.getElementById('parsed-list');
  if (!c) return;
  const shifts = [];
  const pat = /(\d{1,2}[:.]\d{2})\s*[-–→to]+\s*(\d{1,2}[:.]\d{2})/gi;
  (S.ttLines || []).forEach(line => {
    let m;
    while ((m = pat.exec(line)) !== null) {
      const norm = t => {
        const p = t.replace('.', ':').split(':');
        return p[0].padStart(2, '0') + ':' + (p[1] || '00').padStart(2, '0');
      };
      shifts.push({ start: norm(m[1]), end: norm(m[2]), line });
    }
  });
  const uniq = shifts.filter((s, i) => shifts.findIndex(x => x.start === s.start && x.end === s.end) === i);
  if (!uniq.length) {
    c.innerHTML = '<div style="font-size:13px;color:var(--t4);text-align:center;padding:12px">No time ranges detected. Set manually on Home tab.</div>';
    return;
  }
  c.innerHTML = uniq.map(s => `
    <div class="ps" onclick="AppTimetable.setShift('${s.start}','${s.end}')">
      <div class="ps-ico">⏰</div>
      <div style="flex:1">
        <div class="ps-t">${s.start} → ${s.end}</div>
        <div class="ps-s">${esc(s.line.substring(0, 55))}</div>
      </div>
      <div class="ps-set">SET →</div>
    </div>`).join('');
}

function setShift(start, end) {
  const { S, saveState } = window.AppState;
  S.shiftStart   = start;
  S.shiftEnd     = end;
  S.alarmFired   = false;
  S.alarm15Fired = false;
  const inS = document.getElementById('in-start');
  const inE = document.getElementById('in-end');
  if (inS) inS.value = start;
  if (inE) inE.value = end;
  saveState();
  window.AppUI.renderWidget();
  window.AppUI.toast(`✅ Shift set: ${start} → ${end}`);
  setTimeout(() => window.AppUI.go('home'), 600);
}

function clearTT() {
  if (!confirm('Clear timetable?')) return;
  const { S, saveState } = window.AppState;
  S.ttText  = '';
  S.ttLines = [];
  saveState();
  renderTT();
  const pl = document.getElementById('parsed-list');
  if (pl) pl.innerHTML = '';
  window.AppUI.toast('Timetable cleared');
}

window.AppTimetable = { pickTT, onTTUpload, toggleManual, saveManual, setShift, clearTT, renderTT, parseTTShifts };
