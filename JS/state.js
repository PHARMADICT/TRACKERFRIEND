/* state.js — single source of truth */
'use strict';

const SK = 'bootsrx_v5';

const DEFAULT_CFG = {
  name: 'VYSAKH',
  hours: 8,
  msg: 'TAKE THE KEY!!',
  alarm: true,
  warn15: true
};

function defaultTasks(custom = []) {
  return [
    { id:'t1',  grp:'SHIFT START',  name:'Clock In',                req:true,  done:false, at:null, type:'check' },
    { id:'t2',  grp:'SHIFT START',  name:'Temperature Chart',       req:true,  done:false, at:null, type:'temp', ti:'', to:'' },
    { id:'t3',  grp:'SHIFT START',  name:'Key Sign',                req:true,  done:false, at:null, type:'check' },
    { id:'t4',  grp:'SHIFT START',  name:'Take Key',                req:true,  done:false, at:null, type:'check' },
    { id:'t5',  grp:'DURING SHIFT', name:'Fridge Temperature Check',req:false, done:false, at:null, type:'check' },
    { id:'t6',  grp:'DURING SHIFT', name:'Near Expiry Check',       req:false, done:false, at:null, type:'check' },
    { id:'t7',  grp:'HANDOVER',     name:'E-Key Handover',          req:true,  done:false, at:null, type:'check' },
    { id:'t8',  grp:'HANDOVER',     name:'E-Cash Handover',         req:true,  done:false, at:null, type:'check' },
    { id:'t9',  grp:'HANDOVER',     name:'Sales Update in Tracker', req:true,  done:false, at:null, type:'check' },
    { id:'t10', grp:'HANDOVER',     name:'Waste Disposed',          req:false, done:false, at:null, type:'check' },
    { id:'t11', grp:'HANDOVER',     name:'Dispensary Cleared',      req:false, done:false, at:null, type:'check' },
    ...custom.map((c, i) => ({
      id: 'c' + i,
      grp: c.grp,
      name: c.name,
      req: c.req,
      done: false,
      at: null,
      type: 'check'
    }))
  ];
}

let S = {
  shiftStart:    null,
  shiftEnd:      null,
  actualStart:   null,
  actualEnd:     null,
  active:        false,
  finished:      false,
  alarmFired:    false,
  alarm15Fired:  false,
  staff:         [],
  notes:         '',
  ttText:        '',
  ttLines:       [],
  tasks:         defaultTasks(),
  customTasks:   [],
  photos:        [],
  history:       [],
  clockRecords:  [],
  cfg:           { ...DEFAULT_CFG }
};

function loadState() {
  try {
    const raw = localStorage.getItem(SK);
    if (!raw) return;
    const p = JSON.parse(raw);
    S = { ...S, ...p };
    if (!S.tasks?.length)    S.tasks        = defaultTasks(S.customTasks || []);
    if (!S.history)          S.history      = [];
    if (!S.clockRecords)     S.clockRecords = [];
    if (!S.customTasks)      S.customTasks  = [];
    if (!S.cfg)              S.cfg          = { ...DEFAULT_CFG };
    else                     S.cfg          = { ...DEFAULT_CFG, ...S.cfg };
  } catch (e) {
    console.warn('State load failed', e);
  }
}

function saveState() {
  try {
    localStorage.setItem(SK, JSON.stringify(S));
  } catch (e) {
    // Photos too big — strip them from history but keep current
    try {
      const slim = { ...S, history: S.history.map(h => ({ ...h, photos: [] })) };
      localStorage.setItem(SK, JSON.stringify(slim));
    } catch (e2) {
      console.warn('State save failed', e2);
    }
  }
}

function resetShiftState() {
  S.active      = false;
  S.finished    = false;
  S.actualStart = null;
  S.actualEnd   = null;
  S.staff       = [];
  S.tasks       = defaultTasks(S.customTasks || []);
  S.photos      = [];
  S.notes       = '';
  S.alarmFired  = false;
  S.alarm15Fired = false;
}

// Export
window.AppState = { S, loadState, saveState, resetShiftState, defaultTasks };
