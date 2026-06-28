// ============================================================
// storage.js  —  Veri okuma/yazma (localStorage + IndexedDB)
// ============================================================

let db;

function openDB() {
  return new Promise((res, rej) => {
    if (db) { res(db); return; }
    const req = indexedDB.open('kisisel_asistan_db', 1);
    req.onupgradeneeded = e => {
      if (!e.target.result.objectStoreNames.contains('backup'))
        e.target.result.createObjectStore('backup');
    };
    req.onsuccess = e => { db = e.target.result; res(db); };
    req.onerror   = () => rej('DB açılamadı');
  });
}

function saveToIndexedDB() {
  openDB().then(db => {
    const payload = { tasks, schedule, studyLog, pomoLog, examLog, weeklyGoalHours, weeklyGoalType, weeklyGoalBySubj, recurSeries, ts: Date.now() };
    db.transaction('backup', 'readwrite').objectStore('backup').put(JSON.stringify(payload), 'latest');
  }).catch(() => {});
}

function loadFromIndexedDB() {
  openDB().then(db => {
    const req = db.transaction('backup', 'readonly').objectStore('backup').get('latest');
    req.onsuccess = () => {
      if (!req.result) return;
      try {
        const d = JSON.parse(req.result);
        if (!localStorage.getItem('app_tasks') && d.tasks) {
          tasks               = d.tasks;
          schedule            = d.schedule;
          studyLog            = d.studyLog     || [];
          pomoLog             = d.pomoLog      || [];
          examLog             = d.examLog      || [];
          weeklyGoalHours     = d.weeklyGoalHours || 0;
          weeklyGoalType      = d.weeklyGoalType  || 'hours';
          weeklyGoalBySubj    = d.weeklyGoalBySubj || {};
          recurSeries         = d.recurSeries  || [];
          renderHome();
        }
      } catch (e) {}
    };
  }).catch(() => {});
}

function loadData() {
  const t = localStorage.getItem('app_tasks');
  const s = localStorage.getItem('app_schedule');
  const l = localStorage.getItem('app_studylog');
  const p = localStorage.getItem('app_pomolog');
  const e = localStorage.getItem('app_examlog');
  const r = localStorage.getItem('app_recurseries');
  const gt = localStorage.getItem('app_goal_type');
  const gb = localStorage.getItem('app_goal_bysubj');
  const gh = localStorage.getItem('app_weekly_goal');

  if (t) tasks            = JSON.parse(t);
  if (s) schedule         = JSON.parse(s);
  if (l) studyLog         = JSON.parse(l);
  if (p) pomoLog          = JSON.parse(p);
  if (e) examLog          = JSON.parse(e);
  if (r) recurSeries      = JSON.parse(r);
  if (gt) weeklyGoalType  = gt;
  if (gb) weeklyGoalBySubj = JSON.parse(gb);
  if (gh) weeklyGoalHours  = parseFloat(gh) || 0;

  loadFromIndexedDB();

  // İlk açılışta örnek veriler (sınav tipine göre)
  if (!t && !s && !l) {
    const td = todayStr(), tmr = tomorrowStr();
    const subj1 = APP_EXAM_TYPE === 'KPSS' ? 'Türkçe'    : 'Türkçe';
    const subj2 = APP_EXAM_TYPE === 'KPSS' ? 'Matematik'  : 'Matematik';
    const subj3 = APP_EXAM_TYPE === 'KPSS' ? 'Tarih'      : 'Fizik';
    const subj4 = APP_EXAM_TYPE === 'KPSS' ? 'Vatandaşlık': 'Kimya';
    tasks = [
      { id: Date.now()+1, name: `${APP_EXAM_TYPE||'KPSS'} Türkçe Denemesi`, date: td,  time: '08:00', remind: 15, mode: 'İnatçı', postponeCount: 0, done: false },
      { id: Date.now()+2, name: 'Bölgesel Antrenman',                        date: td,  time: '18:30', remind: 30, mode: 'Normal', postponeCount: 0, done: false },
      { id: Date.now()+3, name: 'Haftalık tekrar',                            date: tmr, time: '10:00', remind: 60, mode: 'Nazik',  postponeCount: 0, done: false }
    ];
    schedule = [
      { id: Date.now()+4, day: 0, subj: subj1, start: '08:00', end: '10:00', target: 50 },
      { id: Date.now()+5, day: 0, subj: subj2, start: '10:30', end: '12:30', target: 40 },
      { id: Date.now()+6, day: 0, subj: subj3, start: '13:30', end: '15:30', target: 40 },
      { id: Date.now()+7, day: 0, subj: subj4, start: '16:00', end: '18:00', target: 40 }
    ];
    saveData();
  }
}

function saveData() {
  localStorage.setItem('app_tasks',        JSON.stringify(tasks));
  localStorage.setItem('app_schedule',     JSON.stringify(schedule));
  localStorage.setItem('app_studylog',     JSON.stringify(studyLog));
  localStorage.setItem('app_pomolog',      JSON.stringify(pomoLog));
  localStorage.setItem('app_examlog',      JSON.stringify(examLog));
  localStorage.setItem('app_recurseries',  JSON.stringify(recurSeries));
  localStorage.setItem('app_goal_type',    weeklyGoalType);
  localStorage.setItem('app_goal_bysubj',  JSON.stringify(weeklyGoalBySubj));
  localStorage.setItem('app_weekly_goal',  weeklyGoalHours);
  saveToIndexedDB();
}

/* --- Dışa / İçe Aktarma --- */
function exportData() {
  const payload = {
    version: 4,
    exportDate: new Date().toISOString(),
    examType: APP_EXAM_TYPE,
    tasks, schedule, studyLog, pomoLog, examLog,
    weeklyGoalHours, weeklyGoalType, weeklyGoalBySubj, recurSeries
  };
  const a = document.createElement('a');
  a.href     = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  a.download = `asistan-yedek-${todayStr()}.json`;
  a.click();
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const d = JSON.parse(e.target.result);
      if (!d.tasks && !d.studyLog) { alert('Geçersiz yedek dosyası!'); return; }
      if (!confirm('Mevcut veriler silinecek. Devam?')) return;
      tasks              = d.tasks           || [];
      schedule           = d.schedule        || [];
      studyLog           = d.studyLog        || [];
      pomoLog            = d.pomoLog         || [];
      examLog            = d.examLog         || [];
      weeklyGoalHours    = d.weeklyGoalHours || 0;
      weeklyGoalType     = d.weeklyGoalType  || 'hours';
      weeklyGoalBySubj   = d.weeklyGoalBySubj || {};
      recurSeries        = d.recurSeries     || [];
      if (d.examType) setExamType(d.examType);
      saveData();
      localStorage.setItem('app_weekly_goal', weeklyGoalHours);
      ensureRecurringInstances();
      updateSubjectSelects();
      renderAll();
      renderBackup();
      alert('Veriler başarıyla geri yüklendi!');
    } catch { alert('Dosya okunamadı.'); }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function clearAllData() {
  if (!confirm('Tüm veriler silinecek! Devam?')) return;
  tasks = []; schedule = []; studyLog = []; pomoLog = [];
  examLog = []; weeklyGoalHours = 0; weeklyGoalType = 'hours';
  weeklyGoalBySubj = {}; recurSeries = [];
  localStorage.clear();
  saveToIndexedDB();
  renderAll();
  renderBackup();
  alert('Tüm veriler silindi.');
}
