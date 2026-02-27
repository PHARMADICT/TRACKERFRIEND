/* app.js — main entry point */
'use strict';

document.addEventListener('DOMContentLoaded', () => {
  // Load persisted state
  window.AppState.loadState();

  // Wire notes textarea
  const notesEl = document.getElementById('notes-ta');
  if (notesEl) {
    notesEl.addEventListener('input', e => {
      window.AppState.S.notes = e.target.value;
      window.AppState.saveState();
    });
  }

  // Render everything
  window.AppUI.renderAll();

  // Start background timers
  window.AppTimer.startClockTimer();
  window.AppTimer.startAlarmPoll();
});

/* ─── Service Worker ─── */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg => console.log('[SW] registered', reg.scope))
      .catch(err => console.warn('[SW] registration failed', err));
  });
}

/* ─── Global convenience wrappers (called from inline HTML attributes) ─── */
// Navigation
function go(s)             { window.AppUI.go(s); }
// Home
function handleStart()     { window.AppUI.handleStart(); }
function finishShift()     { window.AppUI.finishShift(); }
function addStaff()        { window.AppUI.addStaff(); }
function rmStaff(i)        { window.AppUI.rmStaff(i); }
function staffKey(e)       { window.AppUI.staffKey(e); }
function onTimeChange()    { window.AppUI.onTimeChange(); }
function pickPhoto()       { window.AppUI.pickPhoto(); }
function onPhotos(e)       { window.AppUI.onPhotos(e); }
function rmPhoto(i)        { window.AppUI.rmPhoto(i); }
function keyDone()         { window.AppUI.keyDone(); }
function bellTap()         { window.AppUI.bellTap(); }
// Timetable
function pickTT()          { window.AppTimetable.pickTT(); }
function onTTUpload(e)     { window.AppTimetable.onTTUpload(e); }
function toggleManual()    { window.AppTimetable.toggleManual(); }
function saveManual()      { window.AppTimetable.saveManual(); }
function clearTT()         { window.AppTimetable.clearTT(); }
// Settings
function saveCfg()         { window.AppUI.saveCfg(); }
function toggleSetting(k)  { window.AppUI.toggleSetting(k); }
function addCustomTask()   { window.AppUI.addCustomTask(); }
function delCustomTask(i)  { window.AppUI.delCustomTask(i); }
function exportData()      { window.AppUI.exportData(); }
function exportCSV()       { window.AppUI.exportCSV(); }
function clearAllData()    { window.AppUI.clearAllData(); }
// Summary
function shareSum()        { window.AppUI.shareSum(); }
function newShift()        { window.AppUI.newShift(); }
