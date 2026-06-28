// ============================================================
// pages/home.js  —  Home ekranı render + görev mantığı
// ============================================================

let coachMessages = [
  "Masada değilsen hemen o sandalyeye yapışacaksın.",
  "Netleri yatıp uyuyarak artmaz. Süreyi başlat ve odaklan!",
  "Programı esnetmek veya kaytarmak yok!",
  "Günün hedefini tutturmadan masadan kalkma!",
];
let currentCoachMsg = coachMessages[Math.floor(Math.random() * coachMessages.length)];
let currentAssistantMsg = getNotifMessage ? getNotifMessage() : "Bugünkü ilk sorunu hâlâ bekliyoruz.";

/* ---------- RENDER ---------- */
function renderHome() {
  // Bildirim mesajını config.js'den al
  if (typeof getNotifMessage === 'function' && !currentAssistantMsg) {
    currentAssistantMsg = getNotifMessage();
  }

  const d = new Date();
  // Profil varsa adı göster
  const prf = typeof getProfile === 'function' ? getProfile() : null;
  const hdrSub = prf ? `Merhaba, ${sanitize(prf.name)}! 👋` : `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
  document.getElementById('home-date').textContent = hdrSub;
  const today = todayStr();

  // ---------- STREAK KARTI ----------
  const streak = getStreak();
  const motiv  = getMotivation(streak);
  // Streak: en az 20dk veya 30 soru = 1 gün sayılır
  const todayStudy = studyLog.filter(l => l.date === today);
  const todayMinsTotal = todayStudy.reduce((a, l) => a + (l.mins || 0), 0);
  const todayQTotal    = todayStudy.reduce((a, l) => a + (l.q   || 0), 0);
  const streakActive   = todayMinsTotal >= 20 || todayQTotal >= 30;

  document.getElementById('home-streak-card').innerHTML = `
    <div class="home-streak">
      <div class="home-streak-emoji">${motiv.emoji}</div>
      <div class="home-streak-info">
        <div class="home-streak-val">${streak === 0 ? 'Seri başlamadı' : streak + ' Günlük Seri!'}</div>
        <div class="home-streak-sub">${streakActive ? '✅ Bugün tamamlandı' : motiv.text}</div>
      </div>
      ${streak > 0 ? `<div class="home-streak-num">${streak}<div style="font-size:9px;font-weight:600;color:var(--color-text-tertiary);text-align:center;margin-top:1px;">GÜN</div></div>` : ''}
    </div>`;

  // Rakip kartı Dersler > Genel'e taşındı
  const rivalEl = document.getElementById('home-rival-card');
  if (rivalEl) rivalEl.innerHTML = '';
  if (rivalEl) rivalEl.style.display = 'none';

  // ---------- BİLDİRİMLER ----------
  const ovAll    = tasks.filter(t => isOverdue(t));
  const upcoming = tasks
    .filter(t => !t.done && !isOverdue(t))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));

  // Dinamik asistan mesajı
  const assistantMsg = typeof getContextualNotifMessage === 'function' ? getContextualNotifMessage() : (typeof getNotifMessage === 'function' ? getNotifMessage() : currentAssistantMsg);
  let nhtml = `<div class="notif n-blue" style="margin-bottom:12px;border-color:#818CF8;background:var(--color-background-secondary);"><i class="ti ti-robot" style="color:#6366F1;font-size:20px;"></i><span class="nt"><strong>Tembel Asistanı:</strong><br>${assistantMsg}</span></div>`;

  if (ovAll.length) nhtml += `<div class="notif n-red"><i class="ti ti-alert-triangle"></i><span class="nt"><strong>${ovAll.length} görev gecikmeli</strong> — hemen bak!</span></div>`;
  upcoming.slice(0, 3).forEach(t => {
    const mins = minsUntil(t);
    const safe = sanitize(t.name);
    let notifClass, icon, lbl;
    if (t.date === today) {
      if (mins <= 60) {
        notifClass = 'n-amber'; icon = 'ti-alarm';
        lbl = `<strong>${fmtTimeUntil(mins)}:</strong> ${safe} — ${t.time}`;
      } else {
        notifClass = 'n-blue'; icon = 'ti-bell';
        lbl = `<strong>${fmtTimeUntil(mins)}:</strong> ${safe} — ${t.time}`;
      }
    } else if (t.date === tomorrowStr()) {
      notifClass = 'n-blue'; icon = 'ti-calendar-event';
      lbl = `<strong>Yarın ${t.time}:</strong> ${safe}`;
    } else { return; }
    nhtml += `<div class="notif ${notifClass}"><i class="ti ${icon}"></i><span class="nt">${lbl}</span></div>`;
  });
  document.getElementById('home-notifs').innerHTML = nhtml;

  // Haftalık hedef barları artık Dersler'de — bu div'i temizle
  const goalBarsEl = document.getElementById('home-goal-bars');
  if (goalBarsEl) goalBarsEl.innerHTML = '';

  // ---------- MİNİ BİLGİ KARTLARI ----------
  renderHomeMiniCards();

  // ---------- AI KOÇU ----------
  renderHomeAICoach();

  // ---------- GÜNLÜK GÖREVLER ----------
  renderDailyTasks();

  // ---------- MOTİVASYON DÜŞÜŞÜ ----------
  renderMotivationDrop();

  // ---------- GÖREV İLERLEME ----------
  const todayTasks      = tasks.filter(t => t.date === today);
  const doneTodayCount  = todayTasks.filter(t => t.done).length;
  const totalTodayCount = todayTasks.length;
  document.getElementById('home-prog').style.width = (totalTodayCount ? Math.round(doneTodayCount / totalTodayCount * 100) : 0) + '%';
  document.getElementById('home-prog-lbl').textContent = `Bugün ${doneTodayCount}/${totalTodayCount} görev tamamlandı`;

  // ---------- GÖREV LİSTESİ ----------
  const overdue   = tasks.filter(t => isOverdue(t)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const nowSoon   = tasks.filter(t => {
    if (t.done || isOverdue(t)) return false;
    const m = minsUntil(t);
    return t.date === today && m >= 0 && m <= 120;
  }).sort((a, b) => a.time.localeCompare(b.time));
  const group1    = [...overdue, ...nowSoon];
  const todayRest = tasks.filter(t => {
    if (t.done || isOverdue(t)) return false;
    const m = minsUntil(t);
    return t.date === today && m > 120;
  }).sort((a, b) => a.time.localeCompare(b.time));
  const doneToday = todayTasks.filter(t => t.done).sort((a, b) => a.time.localeCompare(b.time));

  let html = '';
  if (group1.length) {
    html += `<div class="task-group-header"><div class="task-group-dot" style="background:#EF4444;"></div><div class="task-group-lbl">Şimdi / Yaklaşan</div><div class="task-group-cnt">${group1.length}</div></div>`;
    group1.forEach(t => html += taskCardAdvancedHtml(t));
  }
  if (todayRest.length) {
    html += `<div class="task-group-header" style="margin-top:${group1.length?'8px':'0'}"><div class="task-group-dot" style="background:var(--color-accent-primary);"></div><div class="task-group-lbl">Bugün Kalanlar</div><div class="task-group-cnt">${todayRest.length}</div></div>`;
    todayRest.forEach(t => html += taskCardAdvancedHtml(t));
  }
  if (doneToday.length) {
    html += `<div class="task-group-header" style="margin-top:${(group1.length||todayRest.length)?'8px':'0'}"><div class="task-group-dot" style="background:#10B981;"></div><div class="task-group-lbl">Tamamlananlar</div><div class="task-group-cnt">${doneToday.length}</div></div>`;
    doneToday.forEach(t => html += taskCardAdvancedHtml(t));
  }
  if (!html) html = `<div style="text-align:center;padding:3rem 0;color:var(--color-text-tertiary);font-size:14px"><i class="ti ti-mood-smile" style="font-size:32px;display:block;margin-bottom:10px;color:var(--color-border-secondary)"></i>Bugün görev listesi tertemiz!<br>Sağ üstten <strong>+</strong> ile yeni görev ekle.</div>`;
  document.getElementById('home-list').innerHTML = html;
}

// Haftalık hedef ilerleme barları artık Dersler > Genel'de
function renderHomeGoalBars() {
  const container = document.getElementById('home-goal-bars');
  if (container) container.innerHTML = '';
}

/* ── MİNİ BİLGİ KARTLARI ── */
function renderHomeMiniCards() {
  const el = document.getElementById('home-mini-cards');
  if (!el) return;
  const today    = todayStr();
  const streak   = getStreak();
  const todayQ   = studyLog.filter(l=>l.date===today).reduce((a,l)=>a+(l.q||0),0);
  const todayMins = studyLog.filter(l=>l.date===today).reduce((a,l)=>a+(l.mins||0),0);
  const pendingTasks = tasks.filter(t=>!t.done&&t.date===today).length;

  const cards = [
    { icon:'🔥', val: streak,         sub:'Gün Seri',      col:'#F97316' },
    { icon:'🍅', val: pomoSessions,   sub:'Pomodoro',      col:'#EF4444' },
    { icon:'⏱', val: todayMins>=60?(todayMins/60).toFixed(1)+'sa':todayMins+'dk', sub:'Bugün', col:'#8B5CF6' },
    { icon:'📋', val: pendingTasks,   sub:'Kalan Görev',   col:'var(--color-accent-primary)' },
  ];

  el.innerHTML = `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:.4rem 1.2rem .5rem;">
    ${cards.map(c=>`<div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.5rem .3rem;text-align:center;">
      <div style="font-size:16px;line-height:1.2;">${c.icon}</div>
      <div style="font-size:14px;font-weight:800;color:${c.col};line-height:1.1;margin-top:2px;">${c.val}</div>
      <div style="font-size:9px;font-weight:600;color:var(--color-text-tertiary);text-transform:uppercase;letter-spacing:.03em;margin-top:2px;">${c.sub}</div>
    </div>`).join('')}
  </div>`;
}

/* ── AI KOÇU (istatistik bazlı dinamik — gelişmiş) ── */
function renderHomeAICoach() {
  const el = document.getElementById('home-ai-coach');
  if (!el) return;

  const today     = todayStr();
  const subjs     = typeof getSubjects === 'function' ? getSubjects() : [];
  const weeks     = typeof getWeekDates === 'function' ? getWeekDates(0) : [];
  const prevWeeks = typeof getWeekDates === 'function' ? getWeekDates(-1) : [];
  const streak    = typeof getStreak === 'function' ? getStreak() : 0;

  const weekLogs  = studyLog.filter(l => weeks.length && l.date >= weeks[0] && l.date <= weeks[6]);
  const prevLogs  = studyLog.filter(l => prevWeeks.length && l.date >= prevWeeks[0] && l.date <= prevWeeks[6]);
  const todayLogs = studyLog.filter(l => l.date === today);

  const weekQ    = weekLogs.reduce((a,l) => a+(l.q||0), 0);
  const prevQ    = prevLogs.reduce((a,l) => a+(l.q||0), 0);
  const weekMins = weekLogs.reduce((a,l) => a+(l.mins||0), 0);
  const prevMins = prevLogs.reduce((a,l) => a+(l.mins||0), 0);
  const todayQ   = todayLogs.reduce((a,l) => a+(l.q||0), 0);
  const todayMins = todayLogs.reduce((a,l) => a+(l.mins||0), 0);

  // Ders bazlı bu hafta vs geçen hafta
  const subjW = {}, subjP = {};
  weekLogs.forEach(l => { subjW[l.subj] = (subjW[l.subj]||0) + (l.q||0); });
  prevLogs.forEach(l => { subjP[l.subj] = (subjP[l.subj]||0) + (l.q||0); });

  let dropSubj = null, maxDrop = 0, riseSubj = null, maxRise = 0;
  subjs.forEach(s => {
    const cur = subjW[s]||0, prv = subjP[s]||0;
    if (prv > 0 && cur < prv && prv-cur > maxDrop) { maxDrop = prv-cur; dropSubj = s; }
    if (cur - prv > maxRise) { maxRise = cur-prv; riseSubj = s; }
  });

  // Bugün çalışılmayan dersler
  const studiedToday = new Set(todayLogs.map(l=>l.subj));
  const notStudied   = subjs.filter(s => !studiedToday.has(s));

  // Haftalık hedef ilerleme
  let goalPct = null;
  if (weeklyGoalHours > 0) goalPct = Math.min(100, Math.round(weekMins/(weeklyGoalHours*60)*100));

  // Haftalık değişim
  const weekChange = prevQ > 0 ? Math.round((weekQ-prevQ)/prevQ*100) : null;

  // Öneri havuzu — daha spesifik
  const tips = [];

  if (streak >= 30)  tips.push(`🚀 ${streak} günlük muhteşem seri! Durmuyorsun!`);
  else if (streak >= 7)  tips.push(`🔥 ${streak} günlük serin sürüyor. Bozma!`);
  else if (streak >= 3)  tips.push(`💪 ${streak} gün üst üste. Momentum kazanıyorsun.`);
  else if (streak === 0) tips.push(`🌱 Bugün çalışırsan seri başlar. İlk adım en önemli adım.`);

  if (dropSubj && maxDrop >= 10) tips.push(`📉 ${dropSubj} geçen haftaya göre ${maxDrop} soru geride. Bugün odaklan.`);
  else if (dropSubj)             tips.push(`⚠️ ${dropSubj} düşüşte. Küçük bir seans bile fark yaratır.`);

  if (riseSubj && maxRise >= 10) tips.push(`📈 ${riseSubj}'de ${maxRise} soru artış! Bu ivmeyi koru.`);

  if (notStudied.length > 0 && notStudied[0]) tips.push(`⚡ ${notStudied[0]} için bugün hiç giriş yok. 20 dakika bile olsa değer.`);

  if (goalPct !== null && goalPct < 50)        tips.push(`🎯 Haftalık hedefin sadece %${goalPct} tamamlandı. Bugün hız ver!`);
  else if (goalPct !== null && goalPct >= 80)  tips.push(`🎯 Haftalık hedefin %${goalPct}'e ulaştı. Çok az kaldı!`);
  else if (goalPct !== null)                   tips.push(`🎯 Haftalık hedefin %${goalPct} tamamlandı. İyi gidiyorsun.`);

  if (weekChange !== null && weekChange > 15)   tips.push(`📊 Geçen haftaya göre %${weekChange} daha fazla çalıştın. Harika!`);
  else if (weekChange !== null && weekChange < -20) tips.push(`📊 Geçen haftaya göre %${Math.abs(weekChange)} daha az soru çözdün. Temponu artır.`);

  if (pomoSessions === 0)    tips.push(`🍅 Bugün henüz Pomodoro yok. 25 dakikalık bir seans mükemmel başlangıç.`);
  else if (pomoSessions >= 4) tips.push(`🍅 Bugün ${pomoSessions} Pomodoro! Süper odak günü.`);

  if (todayLogs.length === 0) tips.push(`📚 Bugün çalışma girişin yok. Her şey ilk sorudan başlar.`);
  else if (todayQ >= 50)      tips.push(`✅ Bugün ${todayQ} soru çözdün. Günü iyi değerlendiriyorsun!`);
  else if (todayMins >= 60)   tips.push(`⏱ Bugün ${todayMins} dakika çalıştın. Devam et!`);

  if (!tips.length) tips.push(`✅ Bugün her şey yolunda. Öğleden sonrasını da değerlendir!`);

  const tip = tips[Math.floor(Math.random() * Math.min(3, tips.length))];

  el.innerHTML = `<div style="margin:.2rem 1.2rem .5rem;background:linear-gradient(135deg,rgba(99,102,241,.07),rgba(139,92,246,.05));border:1px solid rgba(99,102,241,.15);border-radius:var(--border-radius-md);padding:.7rem .9rem;display:flex;align-items:flex-start;gap:10px;">
    <div style="font-size:22px;line-height:1.3;flex-shrink:0;">🤖</div>
    <div style="flex:1;">
      <div style="font-size:10px;font-weight:700;color:var(--color-accent-primary);text-transform:uppercase;letter-spacing:.06em;margin-bottom:3px;">AI Koç</div>
      <div style="font-size:12px;font-weight:500;color:var(--color-text-primary);line-height:1.5;">${tip}</div>
    </div>
  </div>`;
}

/* ── HAFTALIK RAPOR ── */
function generateWeeklyReport() {
  const today     = todayStr();
  const weeks     = getWeekDates(0);
  const prevWeeks = getWeekDates(-1);
  const weekLogs  = studyLog.filter(l => l.date >= weeks[0] && l.date <= weeks[6]);
  const prevLogs  = studyLog.filter(l => l.date >= prevWeeks[0] && l.date <= prevWeeks[6]);

  const weekQ     = weekLogs.reduce((a,l)=>a+(l.q||0),0);
  const weekMins  = weekLogs.reduce((a,l)=>a+(l.mins||0),0);
  const prevQ     = prevLogs.reduce((a,l)=>a+(l.q||0),0);
  const prevMins  = prevLogs.reduce((a,l)=>a+(l.mins||0),0);

  // Ders bazlı dağılım
  const subjMap = {};
  weekLogs.forEach(l => { subjMap[l.subj]=(subjMap[l.subj]||0)+(l.q||0); });
  const sorted     = Object.entries(subjMap).sort((a,b)=>b[1]-a[1]);
  const mostStudied = sorted[0];
  const leastStudied = sorted[sorted.length-1];

  // Hedef tamamlananlar
  const goalCount = typeof weeklyGoalHours !== 'undefined' && weeklyGoalHours > 0
    ? (weekMins >= weeklyGoalHours*60 ? 1 : 0) : 0;

  const changeQ    = prevQ > 0 ? Math.round((weekQ-prevQ)/prevQ*100) : null;
  const changeMins = prevMins > 0 ? Math.round((weekMins-prevMins)/prevMins*100) : null;

  // AI yorum
  const comments = [];
  if (changeQ !== null && changeQ > 0)  comments.push(`📈 Geçen haftaya göre %${changeQ} daha fazla soru çözdün.`);
  if (changeQ !== null && changeQ < 0)  comments.push(`📉 Geçen haftaya göre %${Math.abs(changeQ)} daha az soru çözdün.`);
  if (mostStudied)  comments.push(`🏆 En çok çalıştığın ders: ${mostStudied[0]} (${mostStudied[1]} soru).`);
  if (leastStudied && leastStudied[0] !== mostStudied?.[0]) comments.push(`⚠️ En az çalıştığın ders: ${leastStudied[0]} (${leastStudied[1]} soru).`);
  if (goalCount > 0) comments.push(`🎯 Bu hafta hedefini tamamladın!`);
  if (!comments.length) comments.push(`📚 Her hafta biraz daha iyi oluyorsun.`);

  let html = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:1rem;">
      <div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.75rem .8rem;text-align:center;">
        <div style="font-size:22px;font-weight:800;color:var(--color-accent-primary);">${weekQ}</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);font-weight:600;text-transform:uppercase;margin-top:2px;">Toplam Soru</div>
        ${changeQ!==null?`<div style="font-size:10px;color:${changeQ>=0?'#10B981':'#EF4444'};font-weight:700;margin-top:2px;">${changeQ>=0?'+':''}${changeQ}% vs geçen hafta</div>`:''}
      </div>
      <div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.75rem .8rem;text-align:center;">
        <div style="font-size:22px;font-weight:800;color:#8B5CF6;">${(weekMins/60).toFixed(1)}sa</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);font-weight:600;text-transform:uppercase;margin-top:2px;">Çalışma Süresi</div>
        ${changeMins!==null?`<div style="font-size:10px;color:${changeMins>=0?'#10B981':'#EF4444'};font-weight:700;margin-top:2px;">${changeMins>=0?'+':''}${changeMins}% vs geçen hafta</div>`:''}
      </div>
    </div>`;

  if (sorted.length > 0) {
    html += `<div style="font-size:11px;font-weight:700;color:var(--color-text-secondary);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.5rem;">Ders Dağılımı</div>`;
    sorted.slice(0, 5).forEach(([subj, q]) => {
      const pct = weekQ ? Math.round(q/weekQ*100) : 0;
      const col = (typeof SC !== 'undefined' && SC[subj]) || '#888';
      html += `<div style="margin-bottom:.4rem;">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:3px;">
          <span>${sanitize(subj)}</span><span style="color:var(--color-text-secondary);">${q} soru · %${pct}</span>
        </div>
        <div style="height:5px;background:var(--color-background-secondary);border-radius:99px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${col};border-radius:99px;"></div>
        </div>
      </div>`;
    });
  }

  html += `<div style="margin-top:1rem;padding:.8rem .9rem;background:linear-gradient(135deg,rgba(99,102,241,.07),rgba(139,92,246,.05));border:1px solid rgba(99,102,241,.15);border-radius:var(--border-radius-md);">
    <div style="font-size:10px;font-weight:700;color:var(--color-accent-primary);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.4rem;">🤖 AI Koç Yorumu</div>
    ${comments.map(c=>`<div style="font-size:12px;font-weight:500;color:var(--color-text-primary);line-height:1.6;margin-bottom:3px;">${c}</div>`).join('')}
  </div>`;

  document.getElementById('weekly-report-content').innerHTML = html;
  document.getElementById('modal-weekly-report').classList.add('open');
}

function checkAndShowWeeklyReport() {
  const today = todayStr();
  const dow   = new Date(today + 'T00:00:00').getDay(); // 0 = Pazar
  if (dow !== 0) return; // Sadece Pazar
  const lastShown = localStorage.getItem('app_weekly_report_shown');
  if (lastShown === today) return; // Bu Pazar zaten gösterildi
  localStorage.setItem('app_weekly_report_shown', today);
  // 3 saniye gecikme — sayfa yüklendikten sonra göster
  setTimeout(generateWeeklyReport, 3000);
}
function renderExamCountdown() {
  const container = document.getElementById('home-countdown');
  if (!container) return;
  const dateStr = localStorage.getItem('app_exam_date');
  if (!dateStr) { container.innerHTML = ''; return; }
  const examDate = new Date(dateStr + 'T00:00:00');
  const today    = new Date(); today.setHours(0,0,0,0);
  const diff     = Math.ceil((examDate - today) / (1000*60*60*24));
  if (diff < 0) { container.innerHTML = ''; return; }
  const examName = APP_EXAM_TYPE || 'Sınav';
  container.innerHTML = `<div class="exam-countdown-card anim-fade-in" onclick="openCountdownModal()">
    <div class="ecc-emoji">📅</div>
    <div style="flex:1;">
      <div class="ecc-days">${diff}</div>
      <div class="ecc-lbl">Gün Kaldı</div>
    </div>
    <div style="text-align:right;">
      <div class="ecc-sub">${examName}</div>
      <div style="font-size:10px;color:var(--color-text-tertiary);margin-top:2px;">${new Date(dateStr).toLocaleDateString('tr-TR')}</div>
    </div>
  </div>`;
}

function openCountdownModal() {
  const existing = localStorage.getItem('app_exam_date') || '';
  const val = prompt('Sınav tarihini gir (YYYY-MM-DD):', existing);
  if (val === null) return;
  if (val && /^\d{4}-\d{2}-\d{2}$/.test(val)) {
    localStorage.setItem('app_exam_date', val);
    renderExamCountdown();
  } else if (val === '') {
    localStorage.removeItem('app_exam_date');
    renderExamCountdown();
  } else {
    alert('Geçerli format: YYYY-MM-DD  (örn: 2025-06-28)');
  }
}

/* ── GÜNLÜK GÖREVLER ── */
let dailyTasksState = {};

function generateDailyTasks() {
  const today = todayStr();
  const saved = JSON.parse(localStorage.getItem('app_daily_tasks') || '{}');
  if (saved.date === today && saved.items) return saved;

  // Sadece kişisel görevler (ders çalışma görevleri dahil değil)
  const todayRealTasks = tasks
    .filter(t => t.date === today && !t.done)
    .slice(0, 4)
    .map(t => ({ id: `task_${t.id}`, text: t.name, done: false, type: 'task', taskId: t.id }));

  const items = [
    ...todayRealTasks,
    { id: 'pomo_daily',  text: '2 Pomodoro seansı tamamla',   done: pomoSessions >= 2, type: 'pomo' },
    { id: 'study_entry', text: 'En az 1 çalışma girişi ekle', done: studyLog.filter(l=>l.date===today).length > 0, type: 'study_check' },
  ].slice(0, 6);

  const data = { date: today, items };
  localStorage.setItem('app_daily_tasks', JSON.stringify(data));
  return data;
}

function renderDailyTasks() {
  const container = document.getElementById('home-daily-tasks');
  if (!container) return;
  const data  = generateDailyTasks();
  const items = data.items || [];
  const done  = items.filter(i => i.done).length;
  const allDone = done === items.length;

  let html = `<div class="daily-tasks-card anim-fade-in">
    <div class="dtc-header">
      <span class="dtc-title">☀️ Günlük Görevler</span>
      <span class="dtc-prog">${done}/${items.length}</span>
    </div>`;
  items.forEach(item => {
    html += `<div class="dtc-item" onclick="toggleDailyTask('${item.id}')">
      <div class="dtc-check ${item.done ? 'done' : ''}"></div>
      <span class="dtc-text ${item.done ? 'done' : ''}">${sanitize(item.text)}</span>
      <span class="dtc-xp">+10 XP</span>
    </div>`;
  });
  if (allDone) html += `<div class="dtc-all-done">🎉 Günlük görevler tamamlandı! Harika iş!</div>`;
  html += `</div>`;
  container.innerHTML = html;
}

function toggleDailyTask(id) {
  const data  = generateDailyTasks();
  const item  = data.items.find(i => i.id === id);
  if (!item) return;
  item.done = !item.done;
  localStorage.setItem('app_daily_tasks', JSON.stringify(data));
  renderDailyTasks();
  if (item.done) {
    checkNewAchievements();
    if (typeof addXP === 'function') addXP(10);
  }
}

/* ── MOTİVASYON DÜŞÜŞÜ TESPİTİ ── */
function renderMotivationDrop() {
  const container = document.getElementById('home-motivation-drop');
  if (!container) return;

  const today = todayStr();
  const last7 = Array.from({length:7}, (_,i) => addDays(today, -(i+1)));
  const prev7 = Array.from({length:7}, (_,i) => addDays(today, -(i+8)));

  const last7Q = studyLog.filter(l => last7.includes(l.date)).reduce((a,l) => a+(l.q||0), 0);
  const prev7Q = studyLog.filter(l => prev7.includes(l.date)).reduce((a,l) => a+(l.q||0), 0);

  if (prev7Q > 0 && last7Q < prev7Q * 0.6 && last7Q > 0) {
    const drop = Math.round((1 - last7Q/prev7Q) * 100);
    container.innerHTML = `<div class="motivation-drop-alert anim-fade-in">
      <div class="mda-icon">📉</div>
      <div>
        <div class="mda-title">Son günlerde tempon düştü</div>
        <div class="mda-sub">Geçen hafta: ${prev7Q} soru · Bu hafta: ${last7Q} soru (%${drop} düşüş)</div>
        <button class="mda-btn" onclick="openGoalModal()">Hedefleri Küçült</button>
      </div>
    </div>`;
  } else {
    container.innerHTML = '';
  }
}


function taskCardAdvancedHtml(t) {
  const ov       = isOverdue(t);
  const mins     = minsUntil(t);
  const lateMins = minsSince(t);
  const soon     = !ov && !t.done && mins >= 0 && mins <= 60;

  // Öncelik rengi
  const prioMap = {
    kritik: { label:'🔴 Kritik', bg:'#FEF2F2', col:'#EF4444', border:'#FECACA' },
    yuksek: { label:'🟠 Yüksek', bg:'#FFF7ED', col:'#F97316', border:'#FED7AA' },
    normal: { label:'🟢 Normal', bg:'#F0FDF4', col:'#10B981', border:'#A7F3D0' },
    dusuk:  { label:'🔵 Düşük',  bg:'#EFF6FF', col:'#3B82F6', border:'#BFDBFE' },
  };
  const prio    = t.priority || 'normal';
  const prioInfo = prioMap[prio] || prioMap.normal;
  const prioBadge = `<span style="font-size:10px;padding:2px 7px;border-radius:5px;font-weight:700;background:${prioInfo.bg};color:${prioInfo.col};border:1px solid ${prioInfo.border};">${prioInfo.label}</span>`;

  let statusTags = '';
  if (ov && !t.done)                statusTags += `<span class="tag tag-red"><i class="ti ti-alarm"></i> ${fmtDelayText(lateMins)}</span>`;
  else if (!t.done && mins<=60 && mins>0)  statusTags += `<span class="tag tag-yellow"><i class="ti ti-clock"></i> ${mins} dk sonra</span>`;
  else if (!t.done && mins>60 && mins<=1440) {
    const h2=Math.floor(mins/60), m2=mins%60;
    statusTags += `<span class="tag tag-yellow" style="background:#F0FDF4;color:#15803D;"><i class="ti ti-clock"></i> ${h2}sa${m2>0?' '+m2+'dk':''} sonra</span>`;
  }
  if (t.postponeCount > 0) statusTags += `<span class="tag tag-gray"><i class="ti ti-history"></i> ${t.postponeCount}x ertelendi</span>`;

  const mStr  = (t.mode || 'Normal').toLowerCase();
  const mClass = mStr === 'i̇natçı' || mStr === 'inatçı' ? 'inatci' : mStr;
  const modeColors = { nazik:'#10B981', normal:'#6366F1', inatci:'#EF4444' };
  const modeBg     = { nazik:'#ECFDF5', normal:'#E0E7FF', inatci:'#FEF2F2' };
  const modeColor  = modeColors[mClass] || '#6366F1';
  const modeBgC    = modeBg[mClass]    || '#E0E7FF';
  const modeBadge  = `<span style="font-size:10px;padding:2px 7px;border-radius:5px;font-weight:700;background:${modeBgC};color:${modeColor};">${t.mode||'Normal'}</span>`;
  const safeName   = sanitize(t.name);
  const recurIcon  = t.seriesId ? `<i class="ti ti-repeat" style="color:var(--color-accent-primary);font-size:13px;margin-right:4px;"></i>` : '';

  return `
    <div class="task-card-advanced ${ov&&!t.done?'ov':''} ${soon?'soon':''}" id="task-${t.id}">
      <div class="task-card-header">
        <h4 class="task-title ${t.done?'struck':''}">${recurIcon}${safeName}</h4>
        <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">${prioBadge} ${modeBadge}</div>
      </div>
      <div class="tc-meta" style="margin-bottom:8px;">
        <span class="tc-time ${ov&&!t.done?'ov':''}"><i class="ti ti-clock"></i> ${t.time}</span>
        <span style="font-size:11px;color:var(--color-text-tertiary);margin-left:auto;"><i class="ti ti-bell"></i> ${t.remind}dk</span>
      </div>
      ${statusTags ? `<div class="task-status-tags">${statusTags}</div>` : ''}
      <div class="task-quick-actions">
        ${!t.done ? `
          <button class="btn-action" onclick="postponeTask(${t.id},10)"><i class="ti ti-clock-forward"></i> 10dk</button>
          <button class="btn-action" onclick="postponeTask(${t.id},30)"><i class="ti ti-clock-forward"></i> 30dk</button>
          <button class="btn-action" onclick="moveToTomorrow(${t.id})"><i class="ti ti-calendar-forward"></i> Yarına</button>
        ` : ''}
        <button class="btn-action btn-done" onclick="toggleDone(${t.id})" style="${t.done?'background:var(--color-background-secondary);color:var(--color-text-primary);border-color:var(--color-border-secondary);':''}">
          <i class="ti ${t.done?'ti-arrow-back-up':'ti-check'}"></i> ${t.done?'Geri Al':'Tamamlandı'}
        </button>
        <button class="btn-action" onclick="delTask(${t.id})" style="flex:0.3;color:#EF4444;background:#FEF2F2;border-color:#FECACA;"><i class="ti ti-trash"></i></button>
      </div>
    </div>`;
}

/* ---------- GÖREV CRUD ---------- */
let remindVal = 5, taskModeVal = 'Normal', repeatVal = 'once', repeatDaysVal = [];
let taskPrioVal = 'normal';

function selPrio(el) {
  taskPrioVal = el.dataset.val;
  document.querySelectorAll('.prio-tab').forEach(b => b.style.opacity = '.5');
  el.style.opacity = '1';
}

function saveTask() {
  const name = document.getElementById('t-name').value.trim();
  const date = document.getElementById('t-date').value;
  const time = document.getElementById('t-time').value;
  if (!name || !date || !time) return;
  const priority = taskPrioVal || 'normal';
  if (repeatVal === 'once') {
    const t = { id: newId(), name, date, time, remind: remindVal, mode: taskModeVal, priority, postponeCount: 0, done: false, seriesId: null };
    tasks.push(t); saveData(); schedTask(t);
  } else {
    const dow = new Date(date + 'T00:00:00').getDay();
    const idx = dow === 0 ? 6 : dow - 1;
    let days;
    if      (repeatVal === 'daily')  days = [0,1,2,3,4,5,6];
    else if (repeatVal === 'weekly') days = [idx];
    else days = repeatDaysVal.length ? [...repeatDaysVal] : [idx];
    const rule = { id: newId(), name, time, remind: remindVal, mode: taskModeVal, priority, repeat: repeatVal, days, startDate: date, active: true, excludedDates: [] };
    recurSeries.push(rule); saveData(); ensureRecurringInstances();
    tasks.filter(t => t.seriesId === rule.id).forEach(t => schedTask(t));
  }
  closeMod('modal-task'); renderAll();
}
let pendingDelTaskId = null;
const RECUR_WINDOW_DAYS = 60;
let __idSeq = 0;
function newId() { return Date.now() * 1000 + (__idSeq++ % 1000); }

function schedTask(t) {
  const delay = dateObj(t) - new Date();
  function startPing() {
    if (taskTimers[t.id]) clearInterval(taskTimers[t.id]);
    const f = tasks.find(x => x.id === t.id);
    if (f && !f.done) sendNotification(`Görev Zamanı! (${f.mode} Mod)`, `${f.time} - ${f.name}`);
    taskTimers[t.id] = setInterval(() => {
      const cur = tasks.find(x => x.id === t.id);
      if (!cur || cur.done) { clearInterval(taskTimers[t.id]); return; }
      sendNotification('Hatırlatma', `${cur.name} görevi gecikti!`);
      renderHome();
    }, t.remind * 60000);
    renderHome();
  }
  if (delay <= 0) { if (!t.done) startPing(); }
  else setTimeout(() => { const f = tasks.find(x => x.id === t.id); if (f && !f.done) startPing(); }, delay);
}

function toggleDone(id) {
  const t = tasks.find(t => t.id === id); if (!t) return;
  t.done = !t.done; saveData();
  if (t.done) {
    if (taskTimers[id]) { clearInterval(taskTimers[id]); delete taskTimers[id]; }
    if (typeof addXP === 'function') addXP(15);
    if (typeof checkNewAchievements === 'function') checkNewAchievements();
  }
  renderAll();
}
function postponeTask(id, mins) {
  const t = tasks.find(x => x.id === id); if (!t) return;
  const nd = new Date(new Date().getTime() + mins * 60000);
  t.date = nd.toISOString().split('T')[0]; t.time = nd.toTimeString().slice(0,5);
  t.postponeCount = (t.postponeCount || 0) + 1;
  saveData(); if (taskTimers[id]) { clearInterval(taskTimers[id]); delete taskTimers[id]; }
  schedTask(t); renderAll();
}
function moveToTomorrow(id) {
  const t = tasks.find(x => x.id === id); if (!t) return;
  const nd = new Date(); nd.setDate(nd.getDate() + 1);
  t.date = nd.toISOString().split('T')[0]; t.postponeCount = (t.postponeCount || 0) + 1;
  saveData(); if (taskTimers[id]) { clearInterval(taskTimers[id]); delete taskTimers[id]; }
  schedTask(t); renderAll();
}
function delTask(id) {
  const t = tasks.find(x => x.id === id); if (!t) return;
  if (t.seriesId) { pendingDelTaskId = id; document.getElementById('modal-recur-del').classList.add('open'); return; }
  if (taskTimers[id]) { clearInterval(taskTimers[id]); delete taskTimers[id]; }
  tasks = tasks.filter(t => t.id !== id); saveData(); renderAll();
}
function confirmDelRecur(scope) {
  const id = pendingDelTaskId;
  const t  = tasks.find(x => x.id === id);
  if (!t) { closeMod('modal-recur-del'); return; }
  if (taskTimers[id]) { clearInterval(taskTimers[id]); delete taskTimers[id]; }
  if (scope === 'one') {
    const rule = recurSeries.find(r => r.id === t.seriesId);
    if (rule) { rule.excludedDates = rule.excludedDates || []; rule.excludedDates.push(t.date); }
    tasks = tasks.filter(x => x.id !== id);
  } else {
    const sid  = t.seriesId;
    const rule = recurSeries.find(r => r.id === sid);
    if (rule) rule.active = false;
    const today = todayStr();
    tasks = tasks.filter(x => !(x.seriesId === sid && x.date >= today && !x.done));
  }
  saveData(); closeMod('modal-recur-del'); pendingDelTaskId = null; renderAll();
}
function ensureRecurringInstances() {
  if (!recurSeries.length) return;
  const today   = todayStr();
  const horizon = addDays(today, RECUR_WINDOW_DAYS);
  let changed   = false;
  recurSeries.forEach(rule => {
    if (!rule.active) return;
    let cursor = rule.startDate > today ? rule.startDate : today;
    while (cursor <= horizon) {
      const dow = new Date(cursor + 'T00:00:00').getDay();
      const idx = dow === 0 ? 6 : dow - 1;
      if (rule.days.includes(idx) && !(rule.excludedDates||[]).includes(cursor)) {
        if (!tasks.some(t => t.seriesId === rule.id && t.date === cursor)) {
          tasks.push({ id: newId(), seriesId: rule.id, name: rule.name, date: cursor, time: rule.time, remind: rule.remind, mode: rule.mode, postponeCount: 0, done: false });
          changed = true;
        }
      }
      cursor = addDays(cursor, 1);
    }
  });
  if (changed) saveData();
}
