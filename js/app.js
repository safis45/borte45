// ============================================================
// app.js — Giriş noktası, global state, init
// ============================================================

// --- Global State ---
let tasks           = [];
let schedule        = [];
let studyLog        = [];
let recurSeries     = [];
let weeklyGoalHours = 0;
let weeklyGoalType  = 'hours'; // 'hours' | 'questions'
let weeklyGoalBySubj = {};     // { 'Matematik': 300, ... }

let pomoLog            = [];
let pomoSessions       = 0;
let pomoFocusMins      = 0;
let pomoSessionsInCycle = 0;

let examLog   = [];
let chartInst = {};

// Takvim state
let selDate  = todayStr();
let calYear  = new Date().getFullYear();
let calMonth = new Date().getMonth();

// --- Onboarding ---
function showOnboarding() {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('s-onboarding').classList.add('active');
  document.querySelector('.bnav').style.display = 'none';
}

function selectExamTypeAndStart(type) {
  setExamType(type);

  // Sınav tipine göre koç mesajları
  if (type === 'KPSS') {
    coachMessages = [
      "KPSS mesaisi 08:00'de başlar, 18:00'de biter!",
      "Matematik ve Türkçe netleri yatıp uyuyarak artmaz.",
      "Tarih ve Coğrafya programı seni bekliyor.",
      "Vatandaşlık konuları kendiliğinden ezberlenmez.",
      "Güncel bilgileri takip etmeden olmaz, hadi başla!",
    ];
  } else {
    coachMessages = [
      "TYT netlerin kendiliğinden artmayacak, çalış!",
      "AYT için zaman daralıyor, hadi başla!",
      "Fizik formülleri uyurken aklına gelmez.",
      "Matematik çalışmadan net artmaz.",
      "YKS'ye kadar her gün önemli, atlatma!",
    ];
  }
  currentCoachMsg = coachMessages[Math.floor(Math.random() * coachMessages.length)];

  // Profil varsa sınav türünü de güncelle
  const prf = getProfile();
  if (prf) { prf.examType = type; saveProfile(prf); }

  // Onboarding kapan, app başlasın
  document.getElementById('s-onboarding').classList.remove('active');
  document.getElementById('s-home').classList.add('active');
  document.querySelector('.bnav').style.display = '';
  document.querySelector('.nb[aria-label="Bugün"]')?.classList.add('act');
  startApp();
}

// --- Init ---
function init() {
  initTheme();

  if (!hasExamType()) {
    // İlk açılış: onboarding göster
    showOnboarding();
    return;
  }

  startApp();
}

function startApp() {
  loadData();
  loadWeeklyGoal();
  ensureRecurringInstances();
  renderHome();
  schedulePendingTasks();
  updateSubjectSelects();

  // Achievement + XP kontrolü
  if (typeof checkNewAchievements === 'function') checkNewAchievements();

  // Haftalık rapor — Pazar günü otomatik göster
  if (typeof checkAndShowWeeklyReport === 'function') checkAndShowWeeklyReport();

  // Pomodoro günlük sıfırlama
  const lastPomoDay = localStorage.getItem('app_pomo_day');
  const today = todayStr();
  if (lastPomoDay !== today) {
    pomoSessions        = 0;
    pomoFocusMins       = 0;
    pomoLog             = [];
    pomoSessionsInCycle = 0;
    localStorage.setItem('app_pomo_day', today);
  }

  // Dakikada bir home ekranını güncelle (tekrar çalışmayı önle)
  if (!window._homeInterval) {
    window._homeInterval = setInterval(() => {
      const active = document.querySelector('.screen.active');
      if (active && active.id === 's-home') renderHome();
      // Gece 00:00 geçişinde pomodoro sıfırla
      const now = todayStr();
      if (localStorage.getItem('app_pomo_day') !== now) {
        pomoSessions = 0; pomoFocusMins = 0; pomoLog = []; pomoSessionsInCycle = 0;
        localStorage.setItem('app_pomo_day', now);
        if (typeof currentStudyTab !== 'undefined' && currentStudyTab === 'pomo') {
          renderPomoTo('pomo-content2');
        }
      }
    }, 60000);
  }
}

function schedulePendingTasks() {
  tasks.forEach(t => { if (!t.done) schedTask(t); });
}

document.addEventListener('DOMContentLoaded', init);
