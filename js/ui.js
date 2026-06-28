// ============================================================
// ui.js  —  Tema, modal, ortak UI fonksiyonları
// ============================================================

/* --- Tema --- */
function initTheme() {
  if (localStorage.getItem('app_dark_mode') === 'true')
    document.body.classList.add('dark-mode');
  updateThemeIcon();
}

function toggleTheme() {
  document.body.classList.toggle('dark-mode');
  const isDark = document.body.classList.contains('dark-mode');
  localStorage.setItem('app_dark_mode', isDark);
  updateThemeIcon();
  if (currentStudyTab === 'istat')  renderStudyIstat();
  else if (currentStudyTab === 'deneme') renderExam();
}

function updateThemeIcon() {
  const isDark = document.body.classList.contains('dark-mode');
  ['theme-icon','theme-icon2','theme-icon3'].forEach(id => {
    const icon = document.getElementById(id);
    if (icon) icon.className = isDark ? 'ti ti-sun' : 'ti ti-moon';
  });
  const meta = document.getElementById('theme-color-meta');
  if (meta) meta.content = isDark ? '#0F172A' : '#F8FAFC';
}

/* --- Modaller --- */
function openModal(type, dateHint) {
  requestNotificationPermission();

  if (type === 'task') {
    document.getElementById('t-name').value  = '';
    document.getElementById('t-date').value  = dateHint || todayStr();
    document.getElementById('t-time').value  = nowTime();
    remindVal = 5; taskModeVal = 'Normal'; repeatVal = 'once'; repeatDaysVal = [];
    if (typeof taskPrioVal !== 'undefined') taskPrioVal = 'normal';
    document.querySelectorAll('.prio-tab').forEach(b => b.style.opacity = '1');
    // Normal önceliği aktif et
    const normalPrio = document.querySelector('.prio-tab[data-val="normal"]');
    if (normalPrio) { document.querySelectorAll('.prio-tab').forEach(b=>b.style.opacity='.5'); normalPrio.style.opacity='1'; }
    document.querySelectorAll('#modal-task .rem-tab').forEach(r    => r.classList.toggle('act', r.dataset.val === '5'));
    document.querySelectorAll('#modal-task .mode-tab').forEach(r   => r.classList.toggle('act', r.dataset.val === 'Normal'));
    document.querySelectorAll('#modal-task .repeat-tab').forEach(r => r.classList.toggle('act', r.dataset.val === 'once'));
    document.querySelectorAll('#modal-task .repeat-day-tab').forEach(r => {
      r.classList.remove('act');
      r.style.background   = '';
      r.style.color        = 'var(--color-text-secondary)';
      r.style.borderColor  = 'var(--color-border-secondary)';
    });
    document.getElementById('repeat-days-wrap').style.display = 'none';
    document.getElementById('modal-task').classList.add('open');
    setTimeout(() => document.getElementById('t-name').focus(), 80);

  } else if (type === 'sch') {
    document.getElementById('sch-target').value       = '';
    document.getElementById('sch-duration').value     = '';
    document.getElementById('sch-duration-unit').value = 'saat';
    document.getElementById('modal-sch').classList.add('open');

  } else if (type === 'exam') {
    document.getElementById('ex-date').value = todayStr();
    document.getElementById('ex-name').value = '';
    document.getElementById('ex-note').value = '';
    ['ex-tyt-tur-c','ex-tyt-tur-w','ex-tyt-mat-c','ex-tyt-mat-w','ex-tyt-fen-c','ex-tyt-fen-w','ex-tyt-sos-c','ex-tyt-sos-w',
     'ex-ayt-mat-c','ex-ayt-mat-w','ex-ayt-fiz-c','ex-ayt-fiz-w','ex-ayt-kim-c','ex-ayt-kim-w','ex-ayt-bio-c','ex-ayt-bio-w',
     'ex-ayt-tar-c','ex-ayt-tar-w','ex-ayt-cog-c','ex-ayt-cog-w','ex-ayt-ede-c','ex-ayt-ede-w','ex-ayt-fel-c','ex-ayt-fel-w',
     'ex-kpss-tur-c','ex-kpss-tur-w','ex-kpss-mat-c','ex-kpss-mat-w','ex-kpss-tar-c','ex-kpss-tar-w',
     'ex-kpss-cog-c','ex-kpss-cog-w','ex-kpss-vat-c','ex-kpss-vat-w','ex-kpss-gun-c','ex-kpss-gun-w','ex-kpss-sure'
    ].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    // Önizleme kutularını gizle
    ['ex-tyt-preview','ex-ayt-preview','ex-kpss-preview'].forEach(id => { const el = document.getElementById(id); if (el) el.style.display='none'; });

    // Sınav tipine göre varsayılan seçim
    const defaultType = APP_EXAM_TYPE === 'KPSS' ? 'KPSS' : 'TYT';
    examType = defaultType;

    document.getElementById('exam-fields-tyt').style.display  = defaultType === 'TYT'  ? 'block' : 'none';
    document.getElementById('exam-fields-ayt').style.display  = 'none';
    document.getElementById('exam-fields-kpss').style.display = defaultType === 'KPSS' ? 'block' : 'none';

    // Butonları sınav tipine göre gizle/göster
    const tytBtn  = document.getElementById('exam-tyt-btn');
    const aytBtn  = document.getElementById('exam-ayt-btn');
    const kpssBtn = document.getElementById('exam-kpss-btn');
    if (tytBtn)  { tytBtn.style.display  = APP_EXAM_TYPE === 'KPSS' ? 'none' : ''; tytBtn.classList.toggle('act',  defaultType === 'TYT');  }
    if (aytBtn)  { aytBtn.style.display  = APP_EXAM_TYPE === 'KPSS' ? 'none' : ''; aytBtn.classList.remove('act'); }
    if (kpssBtn) { kpssBtn.style.display = APP_EXAM_TYPE === 'YKS'  ? 'none' : ''; kpssBtn.classList.toggle('act', defaultType === 'KPSS'); }

    document.getElementById('modal-exam').classList.add('open');

  } else if (type === 'log') {
    document.getElementById('l-date').value    = todayStr();
    document.getElementById('l-q').value       = '';
    document.getElementById('l-min').value     = '';
    document.getElementById('l-note').value    = '';
    document.getElementById('l-topic').value   = '';
    document.getElementById('l-correct').value = '';
    document.getElementById('l-wrong').value   = '';
    const np = document.getElementById('l-net-preview');
    if (np) np.style.display = 'none';
    document.getElementById('modal-log').classList.add('open');
  }
}

function closeMod(id) { document.getElementById(id).classList.remove('open'); }

/* --- Görev modal seçiciler --- */
function selRem(el) {
  remindVal = parseInt(el.dataset.val);
  document.querySelectorAll('#modal-task .rem-tab').forEach(r => r.classList.remove('act'));
  el.classList.add('act');
}
function selMode(el) {
  taskModeVal = el.dataset.val;
  document.querySelectorAll('#modal-task .mode-tab').forEach(r => r.classList.remove('act'));
  el.classList.add('act');
}
function selRepeat(el) {
  repeatVal = el.dataset.val;
  document.querySelectorAll('#modal-task .repeat-tab').forEach(r => r.classList.remove('act'));
  el.classList.add('act');
  document.getElementById('repeat-days-wrap').style.display = repeatVal === 'custom' ? 'block' : 'none';
}
function selRepeatDay(el) {
  const idx    = parseInt(el.dataset.idx);
  const active = repeatDaysVal.includes(idx);
  if (active) {
    repeatDaysVal = repeatDaysVal.filter(x => x !== idx);
    el.classList.remove('act');
    el.style.background  = '';
    el.style.color       = 'var(--color-text-secondary)';
    el.style.borderColor = 'var(--color-border-secondary)';
  } else {
    repeatDaysVal.push(idx);
    el.classList.add('act');
    el.style.background  = 'var(--color-accent-primary)';
    el.style.color       = '#fff';
    el.style.borderColor = 'var(--color-accent-primary)';
  }
}

/* --- Grafik yardımcısı --- */
function destroyChart(id) {
  if (chartInst[id]) { chartInst[id].destroy(); delete chartInst[id]; }
}

function cmpRow(lbl, oldV, newV, cls, diff) {
  return `<div class="cmp-row"><div class="cmp-lbl">${lbl}</div><div class="cmp-old">${oldV}</div><div class="cmp-new">${newV}</div><div class="cmp-diff ${cls}">${diff}</div></div>`;
}
