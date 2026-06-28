// ============================================================
// pages/achievements.js  —  Başarım sistemi (genişletilmiş)
// ============================================================

const ACHIEVEMENTS = [
  // ── SORU BAŞARIMLARI ──
  { id:'q_10',    icon:'📝', title:'İlk 10 Soru',        desc:'10 soru çöz',            cat:'📝 Soru',   check:s=>s.totalQ>=10,    total:10,    val:s=>s.totalQ },
  { id:'q_100',   icon:'📚', title:'100 Soru',            desc:'100 soru çöz',           cat:'📝 Soru',   check:s=>s.totalQ>=100,   total:100,   val:s=>s.totalQ },
  { id:'q_500',   icon:'🎯', title:'500 Soru',            desc:'500 soru çöz',           cat:'📝 Soru',   check:s=>s.totalQ>=500,   total:500,   val:s=>s.totalQ },
  { id:'q_1000',  icon:'💎', title:'1000 Soru',           desc:'1000 soru çöz',          cat:'📝 Soru',   check:s=>s.totalQ>=1000,  total:1000,  val:s=>s.totalQ },
  { id:'q_5000',  icon:'🏆', title:'5000 Soru',           desc:'5000 soru çöz',          cat:'📝 Soru',   check:s=>s.totalQ>=5000,  total:5000,  val:s=>s.totalQ },
  { id:'q_10000', icon:'👑', title:'10K Soru',            desc:'10000 soru çöz',         cat:'📝 Soru',   check:s=>s.totalQ>=10000, total:10000, val:s=>s.totalQ },

  // ── NET BAŞARIMLARI ──
  { id:'net_10',  icon:'🎯', title:'10 Net',              desc:'Tek sınav 10 net yap',   cat:'🎯 Net',    check:s=>s.bestNet>=10,   total:10,    val:s=>s.bestNet },
  { id:'net_50',  icon:'⚡', title:'50 Net',              desc:'Tek sınav 50 net yap',   cat:'🎯 Net',    check:s=>s.bestNet>=50,   total:50,    val:s=>s.bestNet },
  { id:'net_100', icon:'🔥', title:'100 Net',             desc:'Tek sınav 100 net yap',  cat:'🎯 Net',    check:s=>s.bestNet>=100,  total:100,   val:s=>s.bestNet },

  // ── HATASIZ BAŞARIMLARI ──
  { id:'nw_20',   icon:'⭐', title:'20 Soru Hatasız',     desc:'20 soru 0 yanlış gir',   cat:'⭐ Hatasız', check:s=>s.perfectSessions>=1, total:1, val:s=>s.perfectSessions },
  { id:'nw_50',   icon:'💫', title:'50 Soru Hatasız',     desc:'50 soru 0 yanlış gir',   cat:'⭐ Hatasız', check:s=>s.bigPerfect>=1,    total:1,   val:s=>s.bigPerfect },
  { id:'nw_5x',   icon:'🌟', title:'5 Kez Hatasız',       desc:'5 farklı oturumda yanlış yok', cat:'⭐ Hatasız', check:s=>s.perfectSessions>=5, total:5, val:s=>s.perfectSessions },

  // ── SERİ BAŞARIMLARI ──
  { id:'str_3',   icon:'🌱', title:'3 Gün Seri',          desc:'3 gün üst üste çalış',   cat:'🔥 Seri',   check:s=>s.streak>=3,     total:3,     val:s=>s.streak },
  { id:'str_7',   icon:'🔥', title:'7 Gün Seri',          desc:'7 gün üst üste çalış',   cat:'🔥 Seri',   check:s=>s.streak>=7,     total:7,     val:s=>s.streak },
  { id:'str_14',  icon:'⚡', title:'14 Gün Seri',         desc:'14 gün üst üste çalış',  cat:'🔥 Seri',   check:s=>s.streak>=14,    total:14,    val:s=>s.streak },
  { id:'str_30',  icon:'🚀', title:'30 Gün Seri',         desc:'30 gün üst üste çalış',  cat:'🔥 Seri',   check:s=>s.streak>=30,    total:30,    val:s=>s.streak },
  { id:'str_100', icon:'💎', title:'100 Gün Seri',        desc:'100 gün üst üste çalış', cat:'🔥 Seri',   check:s=>s.streak>=100,   total:100,   val:s=>s.streak },
  { id:'str_365', icon:'👑', title:'365 Gün Seri',        desc:'Tam bir yıl çalış',      cat:'🔥 Seri',   check:s=>s.streak>=365,   total:365,   val:s=>s.streak },

  // ── POMODORO BAŞARIMLARI ──
  { id:'pomo_1',   icon:'🍅', title:'İlk Seans',          desc:'İlk pomodoro seansını tamamla', cat:'🍅 Pomodoro', check:s=>s.pomoTotal>=1,    total:1,    val:s=>s.pomoTotal },
  { id:'pomo_10',  icon:'⏱',  title:'10 Pomodoro',        desc:'10 seans tamamla',       cat:'🍅 Pomodoro', check:s=>s.pomoTotal>=10,   total:10,   val:s=>s.pomoTotal },
  { id:'pomo_50',  icon:'🌿', title:'50 Pomodoro',        desc:'50 seans tamamla',       cat:'🍅 Pomodoro', check:s=>s.pomoTotal>=50,   total:50,   val:s=>s.pomoTotal },
  { id:'pomo_100', icon:'🌳', title:'100 Pomodoro',       desc:'100 seans tamamla',      cat:'🍅 Pomodoro', check:s=>s.pomoTotal>=100,  total:100,  val:s=>s.pomoTotal },
  { id:'pomo_500', icon:'🏕️', title:'500 Pomodoro',       desc:'500 seans tamamla',      cat:'🍅 Pomodoro', check:s=>s.pomoTotal>=500,  total:500,  val:s=>s.pomoTotal },
  { id:'pomo_1000',icon:'🌲', title:'1000 Pomodoro',      desc:'1000 seans tamamla',     cat:'🍅 Pomodoro', check:s=>s.pomoTotal>=1000, total:1000, val:s=>s.pomoTotal },

  // ── DENEME BAŞARIMLARI ──
  { id:'exam_1',   icon:'📋', title:'İlk Deneme',         desc:'İlk denemeyi kaydet',    cat:'📋 Deneme', check:s=>s.examCount>=1,   total:1,    val:s=>s.examCount },
  { id:'exam_5',   icon:'📊', title:'5 Deneme',           desc:'5 deneme kaydet',        cat:'📋 Deneme', check:s=>s.examCount>=5,   total:5,    val:s=>s.examCount },
  { id:'exam_10',  icon:'📈', title:'10 Deneme',          desc:'10 deneme kaydet',       cat:'📋 Deneme', check:s=>s.examCount>=10,  total:10,   val:s=>s.examCount },
  { id:'exam_20',  icon:'🎓', title:'20 Deneme',          desc:'20 deneme kaydet',       cat:'📋 Deneme', check:s=>s.examCount>=20,  total:20,   val:s=>s.examCount },

  // ── GÖREV BAŞARIMLARI ──
  { id:'task_1',   icon:'✅', title:'İlk Görev',          desc:'İlk görevi tamamla',     cat:'✅ Görev',   check:s=>s.taskDone>=1,    total:1,    val:s=>s.taskDone },
  { id:'task_10',  icon:'📌', title:'10 Görev',           desc:'10 görev tamamla',       cat:'✅ Görev',   check:s=>s.taskDone>=10,   total:10,   val:s=>s.taskDone },
  { id:'task_50',  icon:'📎', title:'50 Görev',           desc:'50 görev tamamla',       cat:'✅ Görev',   check:s=>s.taskDone>=50,   total:50,   val:s=>s.taskDone },
  { id:'task_200', icon:'⭐', title:'200 Görev',          desc:'200 görev tamamla',      cat:'✅ Görev',   check:s=>s.taskDone>=200,  total:200,  val:s=>s.taskDone },

  // ── PROGRAM BAŞARIMLARI ──
  { id:'prog_1',   icon:'📅', title:'İlk Program',        desc:'Programa ders ekle',     cat:'📅 Program', check:s=>s.schedCount>=1,  total:1,   val:s=>s.schedCount },
  { id:'prog_7',   icon:'📆', title:'7 Ders Programı',    desc:'7 farklı ders ekle',     cat:'📅 Program', check:s=>s.schedCount>=7,  total:7,   val:s=>s.schedCount },
  { id:'prog_21',  icon:'🗓️', title:'21 Ders Programı',   desc:'21 ders programı kur',   cat:'📅 Program', check:s=>s.schedCount>=21, total:21,  val:s=>s.schedCount },

  // ── ÇALIŞMA BAŞARIMLARI ──
  { id:'study_1',  icon:'📖', title:'İlk Çalışma',        desc:'İlk çalışma girişi ekle', cat:'📖 Çalışma', check:s=>s.logCount>=1,  total:1,   val:s=>s.logCount },
  { id:'study_10', icon:'📓', title:'10 Giriş',           desc:'10 çalışma girişi ekle', cat:'📖 Çalışma', check:s=>s.logCount>=10, total:10,  val:s=>s.logCount },
  { id:'study_50', icon:'💪', title:'50 Giriş',           desc:'50 çalışma girişi ekle', cat:'📖 Çalışma', check:s=>s.logCount>=50, total:50,  val:s=>s.logCount },
  { id:'study_100',icon:'🏋️', title:'100 Giriş',          desc:'100 çalışma girişi ekle',cat:'📖 Çalışma', check:s=>s.logCount>=100,total:100, val:s=>s.logCount },

  // ── ÖZEL / GİZLİ BAŞARIMLAR ──
  { id:'gece_kusu',  icon:'🦉', title:'Gece Kuşu',   desc:'Gece 23:00 sonrası çalış',  cat:'🌙 Özel', check:s=>s.nightOwl,    total:1, val:s=>s.nightOwl?1:0 },
  { id:'erken_kus',  icon:'🐦', title:'Erken Kuş',   desc:'Sabah 06:00 öncesi çalış',  cat:'🌙 Özel', check:s=>s.earlyBird,   total:1, val:s=>s.earlyBird?1:0 },
  { id:'makine',     icon:'🤖', title:'Makine Gibi', desc:'5 gün üst üste 100+ soru',  cat:'🌙 Özel', check:s=>s.machineDays>=5, total:5, val:s=>s.machineDays },
  { id:'mukemmel_h', icon:'🌈', title:'Mükemmel Hafta',desc:'Haftanın her günü çalış', cat:'🌙 Özel', check:s=>s.perfectWeek,  total:1, val:s=>s.perfectWeek?1:0 },
  { id:'odak_canavarı',icon:'🔮',title:'Odak Canavarı',desc:'Günde 5+ Pomodoro yap',  cat:'🌙 Özel', check:s=>s.focusMonster, total:1, val:s=>s.focusMonster?1:0 },
  { id:'disiplin',   icon:'⚔️', title:'Disiplin Ustası',desc:'30 gün program uygula', cat:'🌙 Özel', check:s=>s.disciplineDays>=30,total:30,val:s=>s.disciplineDays },
  { id:'ilk_hedef',  icon:'🎯', title:'İlk Hedef',   desc:'Haftalık hedef belirle',   cat:'🌙 Özel', check:s=>s.hasGoal,      total:1, val:s=>s.hasGoal?1:0 },
  { id:'tam_net',    icon:'💫', title:'Tam Net',      desc:'Bir derste hiç yanlış yapma',cat:'🌙 Özel',check:s=>s.perfectNet,  total:1, val:s=>s.perfectNet?1:0 },
];


function getAchievementStats() {
  const totalQ     = studyLog.reduce((a,l) => a + (l.q||0), 0);
  const streak     = getStreak();
  const examCount  = examLog.length;
  const taskDone   = tasks.filter(t => t.done).length;
  const logCount   = studyLog.length;
  const schedCount = schedule.length;
  const hasGoal    = weeklyGoalHours > 0 || Object.keys(weeklyGoalBySubj).length > 0;
  const pomoTotal  = parseInt(localStorage.getItem('app_pomo_total') || '0') + pomoSessions;
  const goalCompleted = parseInt(localStorage.getItem('app_goal_completed') || '0');

  // En iyi net (tek giriş)
  const bestNet = studyLog.reduce((best, l) => {
    if (!l.correct && !l.wrong) return best;
    const net = (l.correct||0) - (l.wrong||0)/4;
    return Math.max(best, net);
  }, 0);

  // Hatasız çözülen en yüksek soru (tek giriş, wrong===0)
  const bestPerfectQ = studyLog.reduce((best, l) => {
    if ((l.wrong||0) > 0) return best;
    return Math.max(best, l.q||0);
  }, 0);

  // En yüksek soru/dk hızı (tek giriş)
  const bestSpeedQpm = studyLog.reduce((best, l) => {
    if (!l.mins || l.mins <= 0) return best;
    return Math.max(best, (l.q||0) / l.mins);
  }, 0);

  // Günlük istatistikler (her gün için toplam)
  const dayMap = {};
  studyLog.forEach(l => {
    if (!dayMap[l.date]) dayMap[l.date] = { q:0, mins:0, wrong:0 };
    dayMap[l.date].q    += l.q    || 0;
    dayMap[l.date].mins += l.mins || 0;
    dayMap[l.date].wrong += l.wrong || 0;
  });
  const dayVals     = Object.values(dayMap);
  const bestDayQ    = dayVals.reduce((m, d) => Math.max(m, d.q),    0);
  const bestDayMins = dayVals.reduce((m, d) => Math.max(m, d.mins), 0);
  const hadPerfectDay = dayVals.some(d => d.q > 0 && d.wrong === 0);

  // Gece / erken kuş: çalışma girişi saatine göre (note veya localStorage'a kaydedilenler)
  const hadNightStudy = !!localStorage.getItem('app_ach_night');
  const hadEarlyStudy = !!localStorage.getItem('app_ach_early');

  // Pomodoro en çok bir günde
  const pomoByDay = {};
  const pomoArr = JSON.parse(localStorage.getItem('app_pomolog') || '[]');
  pomoArr.forEach(p => {
    if (p.type === 'work' && p.date) pomoByDay[p.date] = (pomoByDay[p.date]||0) + 1;
  });
  const bestDayPomo = Math.max(0, ...Object.values(pomoByDay), pomoSessions);

  // Program tam hafta dolu mu
  const schedDays = new Set(schedule.map(s => s.day));
  const schedFullWeek = schedDays.size >= 5; // en az 5 gün

  // Özel stat alanları
  const perfectSessions = studyLog.filter(l => (l.q||0) >= 20 && (l.wrong||0) === 0).length;
  const bigPerfect      = studyLog.filter(l => (l.q||0) >= 50 && (l.wrong||0) === 0).length;
  const machineDays     = (() => {
    const byDay = {}; studyLog.forEach(l => { byDay[l.date]=(byDay[l.date]||0)+(l.q||0); });
    const days  = Object.entries(byDay).sort((a,b)=>a[0].localeCompare(b[0]));
    let max=0, cur=0, prev='';
    days.forEach(([d,q]) => { if (q>=100) { cur = (prev && addDays(prev,1)===d) ? cur+1 : 1; max=Math.max(max,cur); } else cur=0; prev=d; });
    return max;
  })();
  const perfectWeek = (() => {
    const weeks2 = getWeekDates(0), studied = new Set(studyLog.filter(l=>l.date>=weeks2[0]&&l.date<=weeks2[6]).map(l=>l.date));
    return weeks2.filter(d=>studied.has(d)).length >= 7;
  })();
  const focusMonster    = pomoSessions >= 5;
  const disciplineDays  = (() => {
    const daySet = new Set(studyLog.map(l=>l.date));
    let count=0; schedule.forEach(s => {
      const today2=new Date(); for(let i=0;i<30;i++) {
        const d=new Date(today2); d.setDate(d.getDate()-i);
        const ds=d.toISOString().split('T')[0];
        const dw=d.getDay(); const idx=dw===0?6:dw-1;
        if (s.day===idx && daySet.has(ds)) count++;
      }
    });
    return count;
  })();
  const perfectNet      = studyLog.some(l => (l.q||0) >= 10 && (l.wrong||0) === 0);

  return { totalQ, streak, examCount, taskDone, logCount, schedCount, hasGoal,
           pomoTotal, goalCompleted, bestNet, bestPerfectQ, bestSpeedQpm,
           bestDayQ, bestDayMins, bestDayPomo, hadPerfectDay,
           hadNightStudy, hadEarlyStudy, schedFullWeek,
           perfectSessions, bigPerfect, machineDays, perfectWeek,
           focusMonster, disciplineDays, perfectNet,
           nightOwl: hadNightStudy, earlyBird: hadEarlyStudy };
}

// Çalışma girişi eklenince gece/erken kuş kontrolü
function checkTimeBasedAchievements() {
  const h = new Date().getHours();
  if (h >= 23 || h < 1) localStorage.setItem('app_ach_night', '1');
  if (h < 6)             localStorage.setItem('app_ach_early', '1');
}

function checkNewAchievements() {
  const stats    = getAchievementStats();
  const unlocked = JSON.parse(localStorage.getItem('app_achievements') || '[]');
  const newOnes  = [];
  ACHIEVEMENTS.forEach(a => {
    if (!unlocked.includes(a.id) && a.check(stats)) {
      unlocked.push(a.id);
      newOnes.push(a);
    }
  });
  if (newOnes.length) {
    localStorage.setItem('app_achievements', JSON.stringify(unlocked));
    newOnes.forEach(a => showAchievementToast(a));
  }
  return unlocked;
}

function showAchievementToast(a) {
  const toast = document.createElement('div');
  toast.style.cssText = `position:fixed;bottom:80px;left:50%;transform:translateX(-50%) translateY(20px);background:var(--color-background-primary);border:2px solid var(--color-accent-primary);border-radius:16px;padding:.7rem 1.2rem;box-shadow:0 8px 24px rgba(0,0,0,.15);z-index:9999;display:flex;align-items:center;gap:10px;font-family:var(--font-sans);opacity:0;transition:all .4s cubic-bezier(.34,1.56,.64,1);max-width:300px;`;
  toast.innerHTML = `<span style="font-size:24px">${a.icon}</span><div><div style="font-size:12px;font-weight:800;color:var(--color-text-primary);">🎉 Başarım Açıldı!</div><div style="font-size:11px;font-weight:600;color:var(--color-accent-primary);">${a.title}</div></div>`;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity='1'; toast.style.transform='translateX(-50%) translateY(0)'; }, 50);
  setTimeout(() => { toast.style.opacity='0'; toast.style.transform='translateX(-50%) translateY(-20px)'; setTimeout(() => toast.remove(), 400); }, 3500);
}

function renderAchievements() {
  const container = document.getElementById('achievements-content');
  if (!container) return;
  const stats    = getAchievementStats();
  const unlocked = checkNewAchievements();
  const total    = ACHIEVEMENTS.length;
  const done     = unlocked.length;
  const pct      = Math.round(done / total * 100);
  const cats     = [...new Set(ACHIEVEMENTS.map(a => a.cat))];

  let html = `<div class="ach-hero">
    <div class="ach-hero-title">🏆 Başarımlar</div>
    <div class="ach-hero-sub">${done} / ${total} tamamlandı</div>
    <div style="height:6px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden;margin:.6rem 0 .4rem;">
      <div style="height:100%;width:${pct}%;background:#fff;border-radius:99px;transition:width .6s;"></div>
    </div>
    <div class="ach-hero-stats">
      <div class="ach-hero-stat"><div class="ach-hero-stat-v">${stats.totalQ}</div><div class="ach-hero-stat-l">Soru</div></div>
      <div class="ach-hero-stat"><div class="ach-hero-stat-v">${stats.streak}</div><div class="ach-hero-stat-l">Seri</div></div>
      <div class="ach-hero-stat"><div class="ach-hero-stat-v">${stats.pomoTotal}</div><div class="ach-hero-stat-l">Pomo</div></div>
      <div class="ach-hero-stat"><div class="ach-hero-stat-v">${stats.bestNet.toFixed(1)}</div><div class="ach-hero-stat-l">En İyi Net</div></div>
    </div>
  </div>`;

  cats.forEach(cat => {
    const catAchs      = ACHIEVEMENTS.filter(a => a.cat === cat);
    const unlockedCnt  = catAchs.filter(a => unlocked.includes(a.id)).length;
    html += `<div class="slbl" style="padding:0 1.2rem;">${catLabelMap[cat] || cat} <span style="color:var(--color-text-tertiary);font-weight:500;">(${unlockedCnt}/${catAchs.length})</span></div>`;
    html += `<div class="ach-grid">`;
    catAchs.forEach(a => {
      const isUnlocked = unlocked.includes(a.id);
      const val  = a.val(stats);
      const prog = Math.min(100, Math.round(val / a.total * 100));
      html += `<div class="ach-card ${isUnlocked ? 'unlocked anim-scale-in' : 'locked'}">
        ${isUnlocked ? '<div class="ach-unlock-badge">✓ AÇIK</div>' : ''}
        <div class="ach-icon">${a.icon}</div>
        <div class="ach-title">${a.title}</div>
        <div class="ach-desc">${a.desc}</div>
        ${!isUnlocked ? `<div class="ach-prog-wrap">
          <div class="ach-prog-bar"><div class="ach-prog-fill anim-bar-fill" style="width:${prog}%;"></div></div>
          <div class="ach-prog-lbl">${typeof val === 'number' && a.total > 1 ? val.toFixed(0)+' / '+a.total : (val ? '✓' : '—')}</div>
        </div>` : ''}
      </div>`;
    });
    html += `</div>`;
  });
  html += `<div style="height:1rem;"></div>`;
  container.innerHTML = html;
}

const catLabelMap = {
  soru: '📝 Soru', net: '📊 Net', hatasız: '🎖 Hatasız', hız: '⚡ Hız',
  seri: '🔥 Seri', pomo: '🍅 Pomodoro', görev: '✅ Görev',
  program: '📅 Program', deneme: '📋 Deneme', özel: '✨ Özel', hedef: '🎯 Hedef'
};

function trackPomoTotal() {
  const current = parseInt(localStorage.getItem('app_pomo_total') || '0');
  localStorage.setItem('app_pomo_total', current + 1);
  // Günlük pomo takibi
  const today = todayStr();
  const dayKey = 'app_pomo_day_' + today;
  localStorage.setItem(dayKey, (parseInt(localStorage.getItem(dayKey)||'0') + 1));
  checkNewAchievements();
}
