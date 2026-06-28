let istatFilter = 'week'; // 'week' | 'month' | '3month' | 'all'

// ============================================================
// pages/study.js  —  Dersler ekranı (genel/program/giriş/istat)
// ============================================================

let currentStudyTab  = 'genel';
let editingGirisId   = null;
let girisDetayOpen   = false;
// weeklyGoalHours → app.js'de tanımlı (global)
// examType         → exams.js'de tanımlı (global)
// chartInst        → app.js'de tanımlı (global)

function renderStudy() {
  const weeks = getWeekDates(0);
  document.getElementById('study-week-lbl').textContent = `${fmtDate(weeks[0])} — ${fmtDate(weeks[6])}`;
  switchStudyTab(currentStudyTab);
}

function switchStudyTab(tab) {
  currentStudyTab = tab;
  document.querySelectorAll('.study-pane').forEach(p => p.style.display = 'none');
  document.querySelectorAll('.stab').forEach(b => {
    b.style.color             = 'var(--color-text-tertiary)';
    b.style.borderBottomColor = 'transparent';
    b.classList.remove('act');
  });
  const pane = document.getElementById('study-pane-' + tab);
  if (pane) pane.style.display = 'block';
  const btn  = document.getElementById('stab-' + tab);
  if (btn)  { btn.style.color = 'var(--color-accent-primary)'; btn.style.borderBottomColor = 'var(--color-accent-primary)'; btn.classList.add('act'); }

  const hdrBtn  = document.getElementById('study-hdr-btn');
  const hdrIcon = document.getElementById('study-hdr-btn-icon');
  if (tab === 'program') {
    hdrBtn.style.display = ''; hdrBtn.setAttribute('aria-label','Program ekle');
    hdrBtn.onclick = () => openModal('sch', null); hdrIcon.className = 'ti ti-calendar-plus';
  } else if (tab === 'giris') {
    hdrBtn.style.display = ''; hdrBtn.setAttribute('aria-label','Giriş ekle');
    hdrBtn.onclick = () => openModal('log', null); hdrIcon.className = 'ti ti-plus';
  } else if (tab === 'deneme') {
    hdrBtn.style.display = ''; hdrBtn.setAttribute('aria-label','Deneme ekle');
    hdrBtn.onclick = () => openModal('exam', null); hdrIcon.className = 'ti ti-file-plus';
  } else { hdrBtn.style.display = 'none'; }

  if      (tab === 'genel')   renderStudyGenel();
  else if (tab === 'program') renderStudyProgram();
  else if (tab === 'giris')   renderStudyGiris();
  else if (tab === 'pomo')    { document.getElementById('pomo-stat-lbl2').textContent = `Bugün ${pomoSessions} seans · ${pomoFocusMins}dk odak`; renderPomoTo('pomo-content2'); }
  else if (tab === 'istat')   renderStudyIstat();
  else if (tab === 'deneme')  renderExam();
}

/* ---------- GENEL ---------- */
function getStreak() {
  const studiedDays = new Set(studyLog.map(l => l.date));
  let streak = 0, d = new Date(todayStr());
  while (true) {
    const ds = d.toISOString().split('T')[0];
    if (studiedDays.has(ds)) { streak++; d.setDate(d.getDate() - 1); } else break;
  }
  return streak;
}
function getMotivation(streak) {
  if (streak === 0) return { emoji:'🌱', text:'Bugün başla, küçük bir adım bile fark yaratır!' };
  if (streak === 1) return { emoji:'🔥', text:'Başladın! Yarın da devam et.' };
  if (streak < 3)  return { emoji:'⚡', text:`${streak} günlük seri! Momentum kazanıyorsun.` };
  if (streak < 7)  return { emoji:'💪', text:`${streak} gün üst üste! Harika gidiyorsun.` };
  if (streak < 14) return { emoji:'🏆', text:`${streak} günlük devam! Sen bir makinasın.` };
  return { emoji:'🚀', text:`${streak} GÜN! Efsane bir seri. Durmayacaksın!` };
}
function getWeeklySubjStats() {
  const weeks = getWeekDates(0), stats = {};
  studyLog.filter(l => l.date >= weeks[0] && l.date <= weeks[6]).forEach(l => {
    if (!stats[l.subj]) stats[l.subj] = { q:0, correct:0, wrong:0, mins:0 };
    stats[l.subj].q       += l.q       || 0;
    stats[l.subj].correct += l.correct || 0;
    stats[l.subj].wrong   += l.wrong   || 0;
    stats[l.subj].mins    += l.mins    || 0;
  });
  return stats;
}

function renderStudyGenel() {
  const today    = todayStr();
  const weeks    = getWeekDates(0);
  const weekLogs = studyLog.filter(l => l.date >= weeks[0] && l.date <= weeks[6]);
  const todayLogs = studyLog.filter(l => l.date === today);
  const weekMins  = weekLogs.reduce((a,l) => a+(l.mins||0), 0);
  const weekQ     = weekLogs.reduce((a,l) => a+(l.q||0),    0);
  const streak    = getStreak();
  const motiv     = getMotivation(streak);
  const todayMins = todayLogs.reduce((a,l) => a+(l.mins||0), 0);
  const todayQ    = todayLogs.reduce((a,l) => a+(l.q||0),    0);
  let html = '';

  // ---------- BUGÜNKÜ ÖZET KARTI ----------
  html += `<div style="background:linear-gradient(135deg,rgba(99,102,241,.07),rgba(139,92,246,.05));border:1px solid rgba(99,102,241,.15);border-radius:var(--border-radius-md);padding:.75rem .9rem;margin-bottom:.8rem;">
    <div style="font-size:10px;font-weight:700;color:var(--color-accent-primary);text-transform:uppercase;letter-spacing:.06em;margin-bottom:.5rem;">☀️ Bugünkü Özet</div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
      <div style="background:var(--color-background-primary);border-radius:var(--border-radius-md);padding:.5rem .6rem;">
        <div style="font-size:16px;font-weight:800;color:var(--color-accent-primary);">${todayMins>=60?(todayMins/60).toFixed(1)+'sa':todayMins+'dk'}</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);font-weight:600;text-transform:uppercase;">Çalışma Süresi</div>
      </div>
      <div style="background:var(--color-background-primary);border-radius:var(--border-radius-md);padding:.5rem .6rem;">
        <div style="font-size:16px;font-weight:800;color:#10B981;">${todayQ}</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);font-weight:600;text-transform:uppercase;">Soru Çözüldü</div>
      </div>
      <div style="background:var(--color-background-primary);border-radius:var(--border-radius-md);padding:.5rem .6rem;">
        <div style="font-size:16px;font-weight:800;color:#EF4444;">${pomoSessions}</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);font-weight:600;text-transform:uppercase;">Pomodoro</div>
      </div>
      <div style="background:var(--color-background-primary);border-radius:var(--border-radius-md);padding:.5rem .6rem;">
        <div style="font-size:16px;font-weight:800;color:#F59E0B;">${examLog.filter(e=>e.date===today).length}</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);font-weight:600;text-transform:uppercase;">Deneme</div>
      </div>
    </div>
    ${weeklyGoalHours>0?`<div style="margin-top:.5rem;"><div style="display:flex;justify-content:space-between;margin-bottom:3px;font-size:11px;font-weight:600;color:var(--color-text-secondary);">Haftalık Hedef <span style="color:${Math.round(weekMins/(weeklyGoalHours*60)*100)>=100?'#10B981':'var(--color-text-secondary);'}">${Math.min(100,Math.round(weekMins/(weeklyGoalHours*60)*100))}%</span></div><div style="height:5px;background:var(--color-background-secondary);border-radius:99px;overflow:hidden;"><div style="height:100%;width:${Math.min(100,Math.round(weekMins/(weeklyGoalHours*60)*100))}%;background:var(--color-accent-primary);border-radius:99px;"></div></div></div>`:''}
  </div>`;
  html += `<div style="background:linear-gradient(135deg,var(--color-accent-primary),#8B5CF6);border-radius:var(--border-radius-lg);padding:1rem 1.2rem;margin-bottom:1rem;display:flex;align-items:center;gap:12px;">
    <div style="font-size:32px;line-height:1;">${motiv.emoji}</div>
    <div style="flex:1"><div style="font-size:16px;font-weight:700;color:#fff;">${streak===0?'Seri Yok':streak+' Günlük Seri!'}</div><div style="font-size:11px;font-weight:500;color:rgba(255,255,255,0.8);margin-top:2px">${motiv.text}</div></div>
    ${streak>0?`<div style="text-align:center;"><div style="font-size:26px;font-weight:800;color:#fff;">${streak}</div><div style="font-size:9px;color:rgba(255,255,255,0.7);font-weight:600;">GÜN</div></div>`:''}
  </div>`;
  html += `<div style="background:${todayLogs.length>0?'rgba(16,185,129,0.08)':'var(--color-background-secondary)'};border:1px solid ${todayLogs.length>0?'rgba(16,185,129,0.3)':'var(--color-border-tertiary)'};border-radius:var(--border-radius-md);padding:.8rem 1rem;margin-bottom:1rem;display:flex;align-items:center;gap:10px;">
    <div style="font-size:22px;">${todayLogs.length>0?'✅':'📖'}</div>
    <div style="flex:1"><div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${todayLogs.length>0?'Bugün çalıştın!':'Bugün henüz çalışmadın'}</div>
    <div style="font-size:11px;font-weight:500;color:var(--color-text-secondary);margin-top:2px;">${todayLogs.length>0?`${todayMins}dk · ${todayQ} soru`:'Hadi bir giriş ekle!'}</div></div>
    ${!todayLogs.length?`<button class="btn-p" style="padding:6px 12px;font-size:12px;width:auto;" onclick="switchStudyTab('giris')"><i class="ti ti-plus"></i> Giriş</button>`:''}
  </div>`;
  // Koç mesajı
  html += `<div class="notif n-red" style="margin-bottom:1rem;border-color:#EF4444;margin-left:0;margin-right:0;"><i class="ti ti-speakerphone" style="color:#EF4444;font-size:20px;"></i><span class="nt"><strong>Ders Koçu:</strong><br>${currentCoachMsg}</span></div>`;

  html += `<div class="smc"><div class="sm"><div class="sm-v" style="color:#F59E0B">${(weekMins/60).toFixed(1)}sa</div><div class="sm-l">Haftalık Süre</div></div><div class="sm"><div class="sm-v" style="color:#10B981">${weekQ}</div><div class="sm-l">Haftalık Soru</div></div></div>`;
  html += renderWeeklyGoalCard(weekMins);

  // ---------- GÜNLÜK HEDEF BARLARI (Soru hedefi türünde) ----------
  if (weeklyGoalType === 'questions' && Object.keys(weeklyGoalBySubj).length > 0) {
    const today2 = todayStr();
    html += `<div class="slbl">Günlük Soru Hedefleri</div>
    <div style="margin-bottom:.8rem;">`;
    Object.entries(weeklyGoalBySubj).forEach(([subj, weekTarget]) => {
      if (!weekTarget) return;
      const dailyTarget = Math.round(weekTarget / 7);
      // SADECE o derse ait bugünkü girişleri say
      const done = studyLog.filter(l => l.date === today2 && l.subj === subj).reduce((a,l) => a+(l.q||0), 0);
      const pct  = Math.min(100, dailyTarget ? Math.round(done/dailyTarget*100) : 0);
      const col  = SC[subj] || '#888';
      html += `<div style="margin-bottom:.5rem;">
        <div style="display:flex;justify-content:space-between;margin-bottom:3px;">
          <span style="font-size:12px;font-weight:600;color:var(--color-text-primary);">${sanitize(subj)}</span>
          <span style="font-size:11px;font-weight:600;color:${pct>=100?'#10B981':'var(--color-text-secondary)'};">${done} / ${dailyTarget} ${pct>=100?'✅':''}</span>
        </div>
        <div style="height:6px;background:var(--color-background-secondary);border-radius:99px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${pct>=100?'#10B981':col};border-radius:99px;transition:width .5s;"></div>
        </div>
      </div>`;
    });
    html += `</div>`;
  }

  const weekSubjStats  = getWeeklySubjStats(); // { 'Matematik': {q, correct, wrong, mins}, ... }
  const subjsInSched   = [...new Set(schedule.map(s => s.subj))];
  if (subjsInSched.length) {
    html += `<div class="slbl">Ders Hedefleri</div>`;
    subjsInSched.forEach(subj => {
      // Her dersin hedefini sadece o derse ait kayıtlarla karşılaştır
      const weeklyTarget = schedule.filter(s => s.subj === subj).reduce((a,s) => a+(s.target||0), 0);
      if (!weeklyTarget) return;
      // weekSubjStats[subj].q = sadece o derse ait haftalık toplam soru
      const done = (weekSubjStats[subj] || {}).q || 0;
      const pct  = Math.min(100, weeklyTarget ? Math.round(done / weeklyTarget * 100) : 0);
      const col  = SC[subj] || '#888';
      html += `<div style="margin-bottom:.6rem;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
          <span style="display:flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--color-text-primary);"><span style="width:8px;height:8px;border-radius:2px;background:${col};display:inline-block;"></span>${sanitize(subj)}</span>
          <span style="font-size:11px;font-weight:600;color:${pct>=100?'#10B981':'var(--color-text-secondary)'};">${done}/${weeklyTarget} ${pct>=100?'✅':''}</span>
        </div>
        <div style="height:6px;background:var(--color-background-secondary);border-radius:99px;overflow:hidden;">
          <div style="height:100%;width:${pct}%;background:${pct>=100?'#10B981':col};border-radius:99px;transition:width 0.5s;"></div>
        </div>
      </div>`;
    });
  }
  // ---------- TREND ANALİZ KARTI ----------
  const prevWeeks  = getWeekDates(-1);
  const prevLogs   = studyLog.filter(l => l.date >= prevWeeks[0] && l.date <= prevWeeks[6]);
  const prevSubjQ  = {};
  prevLogs.forEach(l => { prevSubjQ[l.subj] = (prevSubjQ[l.subj]||0) + (l.q||0); });
  const allSubjs   = getSubjects();
  const trendSubjs = allSubjs.filter(s => (weekSubjStats[s]?.q||0) > 0 || (prevSubjQ[s]||0) > 0).slice(0, 6);
  if (trendSubjs.length > 0) {
    html += `<div class="slbl">Ders Trendi (Bu Hafta vs Geçen Hafta)</div>
    <div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.7rem .9rem;margin-bottom:1rem;display:flex;flex-wrap:wrap;gap:6px;">`;
    trendSubjs.forEach(s => {
      const cur = (weekSubjStats[s]?.q||0), prv = (prevSubjQ[s]||0);
      const diff = cur - prv;
      const col  = SC[s] || '#888';
      const arrow = diff > 0 ? '↑' : diff < 0 ? '↓' : '→';
      const arrowCol = diff > 0 ? '#10B981' : diff < 0 ? '#EF4444' : 'var(--color-text-tertiary)';
      html += `<div style="display:flex;align-items:center;gap:4px;background:var(--color-background-primary);border:1px solid var(--color-border-tertiary);border-radius:20px;padding:4px 10px;">
        <span style="width:8px;height:8px;border-radius:50%;background:${col};flex-shrink:0;"></span>
        <span style="font-size:12px;font-weight:600;color:var(--color-text-primary);">${sanitize(s)}</span>
        <span style="font-size:13px;font-weight:800;color:${arrowCol};">${arrow}</span>
        ${diff !== 0 ? `<span style="font-size:10px;color:${arrowCol};font-weight:700;">${diff>0?'+':''}${diff}</span>` : ''}
      </div>`;
    });
    html += `</div>`;
  }

  html += `<div style="height:1rem;"></div>`;

  // ---------- RAKIP KARTI (Dünkü Sen) ----------
  const yesterday = addDays(today, -1);
  const yestStudy = studyLog.filter(l => l.date === yesterday);
  const yestQ     = yestStudy.reduce((a, l) => a + (l.q || 0), 0);
  const yestMins  = yestStudy.reduce((a, l) => a + (l.mins || 0), 0);
  if (yestQ > 0 || yestMins > 0) {
    const ahead   = todayQ > yestQ;
    const behind  = todayQ < yestQ;
    const diff    = Math.abs(todayQ - yestQ);
    let rivalMsg;
    if (ahead)       rivalMsg = `🔥 ${diff} soru öndesin! Devam et!`;
    else if (behind) rivalMsg = `⚡ ${diff} soru geride! Hadi yakala!`;
    else             rivalMsg = `🤝 Berabersiniz! Kim öne geçecek?`;
    html += `<div style="background:var(--color-background-secondary);border-radius:var(--border-radius-lg);padding:.75rem 1rem;border:1px solid var(--color-border-tertiary);margin-bottom:.6rem;">
      <div style="font-size:11px;font-weight:700;color:var(--color-text-tertiary);text-transform:uppercase;letter-spacing:.05em;margin-bottom:.5rem;">🎯 Bugünkü Rakibin — Dünkü Sen</div>
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="flex:1;text-align:center;">
          <div style="font-size:11px;color:var(--color-text-tertiary);margin-bottom:2px;">Dün</div>
          <div style="font-size:18px;font-weight:800;color:${behind?'var(--color-accent-primary)':'var(--color-text-secondary)'};">${yestQ}<span style="font-size:11px;font-weight:500;"> soru</span></div>
          <div style="font-size:10px;color:var(--color-text-tertiary);">${yestMins >= 60 ? (yestMins/60).toFixed(1)+'sa' : yestMins+'dk'}</div>
        </div>
        <div style="font-size:20px;">⚔️</div>
        <div style="flex:1;text-align:center;">
          <div style="font-size:11px;color:var(--color-text-tertiary);margin-bottom:2px;">Bugün</div>
          <div style="font-size:18px;font-weight:800;color:${ahead?'#10B981':behind?'#EF4444':'var(--color-text-primary)'};">${todayQ}<span style="font-size:11px;font-weight:500;"> soru</span></div>
          <div style="font-size:10px;color:var(--color-text-tertiary);">${todayMins >= 60 ? (todayMins/60).toFixed(1)+'sa' : todayMins+'dk'}</div>
        </div>
      </div>
      <div style="font-size:12px;font-weight:600;color:${ahead?'#10B981':behind?'#EF4444':'var(--color-text-secondary)'};text-align:center;margin-top:.5rem;">${rivalMsg}</div>
    </div>`;
  }

  document.getElementById('study-genel-content').innerHTML = html;
}

/* ---------- PROGRAM ---------- */
function renderStudyProgram() {
  const weeks = getWeekDates(0);
  let html = `<div style="display:flex;gap:8px;margin-bottom:1rem;"><button class="btn-p" style="flex:1;" onclick="openModal('sch',null)"><i class="ti ti-calendar-plus"></i> Program Ekle</button></div>`;
  html += `<div class="slbl">Haftalık Program</div>`;
  for (let d = 0; d < 7; d++) {
    const items = schedule.filter(s => s.day === d).sort((a,b) => a.start.localeCompare(b.start));
    html += `<div style="margin-bottom:8px"><div style="font-size:11px;font-weight:700;color:var(--color-text-secondary);margin-bottom:5px;text-transform:uppercase;letter-spacing:.04em;">${DAYSFULL[d]}</div>`;
    if (!items.length) {
      html += `<div style="padding:.7rem .9rem;color:var(--color-text-tertiary);font-size:12px;font-style:italic;background:var(--color-background-secondary);border-radius:var(--border-radius-md);border:1px solid var(--color-border-tertiary);">Program yok</div>`;
    } else {
      items.forEach(s => {
        const col  = SC[s.subj] || '#888';
        const meta = [];
        if (s.target)        meta.push(`<i class="ti ti-target"></i> ${s.target} soru`);
        if (s.durationTarget) meta.push(`<i class="ti ti-clock-hour-4"></i> ${fmtSchDuration(s.durationTarget)}`);
        const metaStr  = meta.length ? ' · ' + meta.join(' · ') : '';
        const weekQ    = studyLog.filter(l => l.date >= weeks[0] && l.date <= weeks[6] && l.subj === s.subj).reduce((a,l) => a+(l.q||0), 0);
        const weekPill = weekQ > 0 ? `<span class="sch-week-pill" style="background:${SB[s.subj]||'#E0E7FF'};color:${SC[s.subj]||'#6366F1'};">Bu hafta: ${weekQ} soru</span>` : '';
        html += `<div style="display:flex;align-items:center;gap:10px;padding:.75rem 1rem;margin-bottom:4px;border-left:4px solid ${col};background:var(--color-background-primary);border-radius:var(--border-radius-md);box-shadow:var(--shadow-sm);">
          <div style="flex:1">
            <div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">${sanitize(s.subj)}</div>
            <div style="font-size:11px;font-weight:500;color:var(--color-text-secondary);margin-top:2px;"><i class="ti ti-clock"></i> ${s.start}–${s.end}${metaStr}</div>
            ${weekPill}
          </div>
          <button onclick="editSch(${s.id})" style="background:none;border:none;cursor:pointer;color:var(--color-accent-primary);font-size:15px;padding:4px;" title="Düzenle"><i class="ti ti-pencil"></i></button>
          <button onclick="delSch(${s.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);font-size:15px;padding:4px;" title="Sil"><i class="ti ti-trash"></i></button>
        </div>`;
      });
    }
    html += `</div>`;
  }
  html += `<div style="height:1rem;"></div>`;
  document.getElementById('study-program-content').innerHTML = html;
}

let editingSchId = null;

function editSch(id) {
  const s = schedule.find(x => x.id === id); if (!s) return;
  editingSchId = id;
  // Formu doldur
  document.getElementById('sch-day').value   = s.day;
  document.getElementById('sch-subj').value  = s.subj;
  document.getElementById('sch-start').value = s.start;
  document.getElementById('sch-end').value   = s.end;
  document.getElementById('sch-target').value = s.target || '';
  if (s.durationTarget) {
    if (s.durationTarget % 60 === 0) {
      document.getElementById('sch-duration').value      = s.durationTarget / 60;
      document.getElementById('sch-duration-unit').value = 'saat';
    } else {
      document.getElementById('sch-duration').value      = s.durationTarget;
      document.getElementById('sch-duration-unit').value = 'dk';
    }
  } else {
    document.getElementById('sch-duration').value = '';
  }
  // Modal başlığını ve buton metnini güncelle
  const mt = document.querySelector('#modal-sch .mt');
  if (mt) mt.textContent = 'Programı Düzenle';
  const saveBtn = document.querySelector('#modal-sch .btn-p');
  if (saveBtn) saveBtn.textContent = 'Güncelle';
  openModal('sch', null);
}

function timeToMins(t) { const [h,m] = t.split(':').map(Number); return h*60+m; }

function saveSch() {
  const day      = parseInt(document.getElementById('sch-day').value);
  const subj     = document.getElementById('sch-subj').value;
  const start    = document.getElementById('sch-start').value;
  const end      = document.getElementById('sch-end').value;
  const target   = parseInt(document.getElementById('sch-target').value) || 0;
  const durRaw   = parseFloat(document.getElementById('sch-duration').value) || 0;
  const durUnit  = document.getElementById('sch-duration-unit').value;
  const durTarget = durRaw ? Math.round(durUnit === 'saat' ? durRaw*60 : durRaw) : 0;
  if (!start || !end) return;
  // Saat çakışması kontrolü
  const newStart = timeToMins(start), newEnd = timeToMins(end);
  const conflict = schedule.filter(s => s.day === day && (editingSchId ? s.id !== editingSchId : true)).find(s => {
    const sS = timeToMins(s.start), sE = timeToMins(s.end);
    return newStart < sE && newEnd > sS;
  });
  if (conflict) {
    const ok = confirm(`⚠️ Saat çakışması: ${conflict.subj} (${conflict.start}–${conflict.end}) ile çakışıyor. Yine de eklemek istiyor musun?`);
    if (!ok) return;
  }

  if (editingSchId) {
    const s = schedule.find(x => x.id === editingSchId);
    if (s) Object.assign(s, { day, subj, start, end, target, durationTarget: durTarget });
    editingSchId = null;
    // Modal başlığını sıfırla
    const mt = document.querySelector('#modal-sch .mt');
    if (mt) mt.textContent = 'Programa Ders Ekle';
    const saveBtn = document.querySelector('#modal-sch .btn-p');
    if (saveBtn) saveBtn.textContent = 'Ekle';
  } else {
    schedule.push({ id: newId(), day, subj, start, end, target, durationTarget: durTarget });
  }
  saveData(); closeMod('modal-sch'); renderStudy();
}

/* ---------- GİRİŞ ---------- */
function renderStudyGiris() {
  const today     = todayStr();
  const todayLogs = studyLog.filter(l => l.date === today).sort((a,b) => b.id - a.id);
  const recentLogs = [...studyLog].filter(l => l.date !== today).sort((a,b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0,10);
  const subjectList = getSubjects();
  const editing = editingGirisId ? studyLog.find(x => x.id === editingGirisId) : null;
  const fDate   = editing ? editing.date   : today;
  const fSubj   = editing ? editing.subj   : subjectList[0];
  const fTopic  = editing ? editing.topic  || '' : '';
  const fMin    = editing ? editing.mins   || '' : '';
  const fQ      = editing ? editing.q      || '' : '';
  const fC      = editing ? editing.correct|| '' : '';
  const fW      = editing ? editing.wrong  || '' : '';
  const fNote   = editing ? editing.note   || '' : '';
  let html = '';

  html += `<div class="card" style="margin-bottom:1rem;">
    <div style="font-size:14px;font-weight:700;color:var(--color-text-primary);margin-bottom:.8rem;"><i class="ti ti-pencil-plus" style="color:var(--color-accent-primary);margin-right:6px;"></i>${editing?'Girişi Düzenle':'Yeni Çalışma Girişi'}</div>
    <div class="row2">
      <div class="fi"><label>Ders</label><select id="ig-subj">${subjectList.map(s=>`<option ${s===fSubj?'selected':''}>${s}</option>`).join('')}</select></div>
      <div class="fi"><label>Konu (opsiyonel)</label><input type="text" id="ig-topic" placeholder="örn. Türev" value="${sanitize(fTopic)}"/></div>
    </div>
    <div class="row2">
      <div class="fi"><label>✅ Doğru</label><input type="number" id="ig-correct" placeholder="0" min="0" value="${fC}" oninput="updateGirisNet()"/></div>
      <div class="fi"><label>❌ Yanlış</label><input type="number" id="ig-wrong" placeholder="0" min="0" value="${fW}" oninput="updateGirisNet()"/></div>
    </div>
    <div id="ig-net-preview" style="font-size:13px;font-weight:700;color:var(--color-accent-primary);padding:4px 0 6px;display:none;text-align:center;background:var(--color-background-secondary);border-radius:8px;margin-bottom:.4rem;"></div>
    <div class="fi"><label>Süre (dk)</label><input type="number" id="ig-min" placeholder="60" min="0" value="${fMin}"/></div>
    <input type="hidden" id="ig-date-default" value="${fDate}"/>
    <button type="button" id="ig-detay-toggle" onclick="toggleGirisDetay()" style="background:${girisDetayOpen?'var(--color-background-secondary)':'none'};border:1px solid ${girisDetayOpen?'var(--color-border-secondary)':'transparent'};border-radius:8px;cursor:pointer;color:var(--color-accent-primary);font-size:12px;font-weight:600;font-family:var(--font-sans);padding:6px 10px;display:flex;align-items:center;gap:6px;width:100%;justify-content:center;">
      <i class="ti ti-${girisDetayOpen?'chevron-up':'adjustments-horizontal'}"></i> ${girisDetayOpen?'Detayı Gizle':'Tarih & Not Ekle'}
    </button>
    <div id="ig-detay-wrap" style="display:${girisDetayOpen?'block':'none'};margin-top:.5rem;">
      <div class="fi"><label>Tarih</label><input type="date" id="ig-date" value="${fDate}"/></div>
      <div class="fi"><label>Not</label><input type="text" id="ig-note" placeholder="Ekstra notlar..." value="${sanitize(fNote)}"/></div>
    </div>
    <div style="display:flex;gap:8px;margin-top:.5rem;">
      ${editing?`<button class="btn-s" style="flex:1;" onclick="cancelGirisEdit()">İptal</button>`:''}
      <button class="btn-p" style="flex:${editing?2:1};" onclick="saveStudyGiris()"><i class="ti ti-check"></i> ${editing?'Güncelle':'Kaydet'}</button>
    </div>
  </div>`;

  html += `<div class="slbl">Bugünkü Kayıtlar</div>`;
  if (!todayLogs.length) html += `<div style="text-align:center;padding:1.2rem 0;color:var(--color-text-tertiary);font-size:13px;"><i class="ti ti-calendar-event" style="font-size:24px;display:block;margin-bottom:6px;"></i>Bugün için henüz giriş yok.</div>`;
  else todayLogs.forEach(l => { html += studyLogItemHtml(l); });

  html += `<div class="slbl">Son Kayıtlar</div>`;
  if (!recentLogs.length) html += `<div style="text-align:center;padding:1.5rem 0;color:var(--color-text-tertiary);font-size:13px;"><i class="ti ti-history" style="font-size:28px;display:block;margin-bottom:8px;"></i>Henüz başka giriş yok.</div>`;
  else recentLogs.forEach(l => { html += studyLogItemHtml(l); });
  html += `<div style="height:1rem;"></div>`;
  document.getElementById('study-giris-content').innerHTML = html;
  if (girisDetayOpen) updateGirisNet();
}

function studyLogItemHtml(l) {
  const col   = SC[l.subj] || '#888';
  let titleStr = sanitize(l.subj);
  if (l.topic) titleStr += ` <span style="color:var(--color-text-tertiary);font-weight:500;">/ ${sanitize(l.topic)}</span>`;
  const c = l.correct || 0, w = l.wrong || 0;
  const net = c || w ? (c - w/4).toFixed(2) : null;
  let metaHtml = '';
  if (c || w) {
    metaHtml = `<div style="font-size:11px;font-weight:500;color:var(--color-text-secondary);margin-top:3px;">
      ✔ Doğru: <strong>${c}</strong> &nbsp; ✖ Yanlış: <strong>${w}</strong> &nbsp; 🎯 Net: <strong style="color:var(--color-accent-primary);">${net}</strong>${l.mins ? ` &nbsp; ⏱ ${l.mins} dk` : ''}
    </div>`;
  } else {
    metaHtml = `<div style="font-size:11px;font-weight:500;color:var(--color-text-secondary);margin-top:3px;">${fmtDate(l.date)} · ${l.q||0} soru · ${l.mins||0}dk</div>`;
  }
  return `<div class="card" style="margin-bottom:6px;padding:.75rem .9rem;">
    <div style="display:flex;align-items:flex-start;gap:10px;">
      <div class="log-dot" style="background:${col};margin-top:4px;"></div>
      <div style="flex:1;">
        <div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">${titleStr}</div>
        ${metaHtml}
        ${l.note?`<div style="font-size:11px;font-style:italic;color:var(--color-text-tertiary);margin-top:3px;">"${sanitize(l.note)}"</div>`:''}
      </div>
      <div style="display:flex;gap:2px;flex-shrink:0;">
        <button onclick="editGiris(${l.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);font-size:15px;padding:4px;"><i class="ti ti-pencil"></i></button>
        <button onclick="delLogAndRefresh(${l.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);font-size:15px;padding:4px;"><i class="ti ti-x"></i></button>
      </div>
    </div>
  </div>`;
}

function toggleGirisDetay()  { girisDetayOpen = !girisDetayOpen; renderStudyGiris(); }
function editGiris(id) {
  const l = studyLog.find(x => x.id === id); if (!l) return;
  editingGirisId = id; girisDetayOpen = !!(l.correct || l.wrong || l.note); renderStudyGiris();
  document.getElementById('study-pane-giris')?.scrollIntoView({ behavior:'smooth', block:'start' });
}
function cancelGirisEdit()   { editingGirisId = null; girisDetayOpen = false; renderStudyGiris(); }
function updateGirisNet() {
  const c  = parseInt(document.getElementById('ig-correct')?.value) || 0;
  const w  = parseInt(document.getElementById('ig-wrong')?.value)   || 0;
  const np = document.getElementById('ig-net-preview');
  if (!np) return;
  if (c > 0 || w > 0) {
    const net = (c - w / 4).toFixed(2);
    np.style.display = 'block';
    np.innerHTML = `🎯 Net: <span style="font-size:16px;">${net}</span> &nbsp;·&nbsp; ✅ ${c} doğru &nbsp; ❌ ${w} yanlış`;
  } else {
    np.style.display = 'none';
  }
}
function saveStudyGiris() {
  const dateVal = document.getElementById('ig-date')?.value
                || document.getElementById('ig-date-default')?.value
                || todayStr();
  const subj    = document.getElementById('ig-subj')?.value;
  const topic   = document.getElementById('ig-topic')?.value.trim() || '';
  const mins    = parseInt(document.getElementById('ig-min')?.value)     || 0;
  const correct = parseInt(document.getElementById('ig-correct')?.value) || 0;
  const wrong   = parseInt(document.getElementById('ig-wrong')?.value)   || 0;
  const note    = document.getElementById('ig-note')?.value.trim() || '';
  const q       = correct + wrong;    // q = doğru + yanlış
  const net     = parseFloat((correct - wrong / 4).toFixed(2));
  if (!dateVal) return;
  if (editingGirisId) {
    const l = studyLog.find(x => x.id === editingGirisId);
    if (l) Object.assign(l, { date: dateVal, subj, topic, mins, q, correct, wrong, net, note });
    editingGirisId = null;
  } else {
    studyLog.push({ id: newId(), date: dateVal, subj, topic, q, mins, note, correct, wrong, net });
    if (typeof addXP === 'function') addXP(10);
    if (typeof checkTimeBasedAchievements === 'function') checkTimeBasedAchievements();
    if (typeof checkNewAchievements === 'function') checkNewAchievements();
  }
  girisDetayOpen = false; saveData(); renderStudyGiris();
}
function delLogAndRefresh(id) {
  studyLog = studyLog.filter(l => l.id !== id);
  if (editingGirisId === id) { editingGirisId = null; girisDetayOpen = false; }
  saveData(); renderStudyGiris();
}
function saveStudyLog() {
  const dateVal = document.getElementById('l-date')?.value || todayStr();
  const subj    = document.getElementById('l-subj')?.value;
  const topic   = document.getElementById('l-topic')?.value.trim() || '';
  const mins    = parseInt(document.getElementById('l-min')?.value)     || 0;
  const qField  = parseInt(document.getElementById('l-q')?.value)       || 0;
  const correct = parseInt(document.getElementById('l-correct')?.value) || 0;
  const wrong   = parseInt(document.getElementById('l-wrong')?.value)   || 0;
  const note    = document.getElementById('l-note')?.value.trim() || '';
  // Net hesapla: doğru - yanlış/4
  const net = parseFloat((correct - wrong / 4).toFixed(2));
  // Soru sayısı: doğru+yanlış varsa ondan, yoksa l-q'dan
  const q   = (correct + wrong) > 0 ? (correct + wrong) : qField;
  if (!dateVal) return;
  studyLog.push({ id: newId(), date: dateVal, subj, topic, q, mins, note, correct, wrong, net });
  saveData();
  closeMod('modal-log');
  if (typeof checkNewAchievements === 'function') checkNewAchievements();
  if (currentStudyTab === 'giris') renderStudyGiris();
  else if (currentStudyTab === 'genel') renderStudyGenel();
  else if (currentStudyTab === 'istat') renderStudyIstat();
}
function updateNetPreview() {
  const c  = parseInt(document.getElementById('l-correct').value) || 0;
  const w  = parseInt(document.getElementById('l-wrong').value)   || 0;
  const np = document.getElementById('l-net-preview');
  if (!np) return;
  if (c > 0 || w > 0) { np.style.display = 'block'; np.textContent = `📊 Net: ${(c-w/4).toFixed(2)} (${c} doğru − ${w}/4 yanlış)`; }
  else np.style.display = 'none';
}

/* ---------- İSTATİSTİK ---------- */
function setIstatFilter(f) { istatFilter = f; renderStudyIstat(); }

function renderStudyIstat() {
  // Filtre hesapla
  const today = todayStr();
  let filterStart;
  if      (istatFilter === 'week')   filterStart = addDays(today, -7);
  else if (istatFilter === 'month')  filterStart = addDays(today, -30);
  else if (istatFilter === '3month') filterStart = addDays(today, -90);
  else                               filterStart = '2000-01-01';
  const filteredLog = studyLog.filter(l => l.date >= filterStart && l.date <= today);
  const filterBtns = ['week','month','3month','all'];
  const filterLbls = ['Bu Hafta','Bu Ay','3 Ay','Tümü'];
  let filterHtml = '<div style="display:flex;gap:6px;margin-bottom:1rem;overflow-x:auto;">';
  filterBtns.forEach((f,i) => {
    const act = istatFilter === f;
    filterHtml += `<button onclick="setIstatFilter('${f}')" style="padding:6px 12px;border-radius:20px;border:1px solid ${act?'var(--color-accent-primary)':'var(--color-border-secondary)'};background:${act?'var(--color-accent-primary)':'var(--color-background-secondary)'};color:${act?'#fff':'var(--color-text-secondary)'};font-size:11px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:var(--font-sans);">${filterLbls[i]}</button>`;
  });
  filterHtml += '</div>';

  const weeks     = getWeekDates(0);
  const prevWeeks = getWeekDates(-1);
  const tl   = studyLog.filter(l => l.date >= weeks[0]     && l.date <= weeks[6]);
  const pl   = studyLog.filter(l => l.date >= prevWeeks[0] && l.date <= prevWeeks[6]);
  const tq   = tl.reduce((a,l) => a+(l.q||0),    0);
  const tm   = tl.reduce((a,l) => a+(l.mins||0), 0);
  const pq   = pl.reduce((a,l) => a+(l.q||0),    0);
  const pm   = pl.reduce((a,l) => a+(l.mins||0), 0);
  const subjs = [...new Set(tl.map(l => l.subj))];
  const isDark = document.body.classList.contains('dark-mode');
  const tCol   = isDark ? '#94A3B8' : '#475569';
  const gridCol = isDark ? '#334155' : '#E2E8F0';
  const activeColor = isDark ? '#818CF8' : '#6366F1';
  const dimColor    = isDark ? '#1E293B' : '#CBD5E1';
  const totalCorrect = tl.reduce((a,l) => a+(l.correct||0), 0);
  const totalWrong   = tl.reduce((a,l) => a+(l.wrong||0),   0);
  const totalNet     = totalCorrect - totalWrong/4;
  let html = '';

  html += `<div class="smc"><div class="sm"><div class="sm-v" style="color:var(--color-accent-primary)">${tq}</div><div class="sm-l">Toplam Soru</div></div><div class="sm"><div class="sm-v" style="color:#8B5CF6">${(tm/60).toFixed(1)}sa</div><div class="sm-l">Çalışma Süresi</div></div></div>`;
  if (tq > 0) html += `<div style="background:var(--color-background-secondary);border-radius:var(--border-radius-md);padding:.8rem 1rem;margin-bottom:1rem;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;border:1px solid var(--color-border-tertiary);">
    <div><div style="font-size:18px;font-weight:700;color:#10B981;">${totalCorrect}</div><div style="font-size:11px;color:var(--color-text-secondary);">✅ Doğru</div></div>
    <div><div style="font-size:18px;font-weight:700;color:#EF4444;">${totalWrong}</div><div style="font-size:11px;color:var(--color-text-secondary);">❌ Yanlış</div></div>
    <div><div style="font-size:18px;font-weight:700;color:var(--color-accent-primary);">${totalNet.toFixed(2)}</div><div style="font-size:11px;color:var(--color-text-secondary);">📊 Net</div></div>
  </div>`;

  html += `<div class="slbl">Günlük Soru</div><div class="chart-wrap"><canvas id="si-daily"></canvas></div>`;
  if (subjs.length) {
    html += `<div class="slbl">Derse Göre Dağılım</div><div class="chart-wrap"><canvas id="si-subj"></canvas></div>`;
    const subjMins = {};
    subjs.forEach(s => { subjMins[s] = tl.filter(l=>l.subj===s).reduce((a,l)=>a+(l.mins||0),0); });
    const sorted = Object.entries(subjMins).sort((a,b) => b[1]-a[1]);
    if (sorted.length >= 2) html += `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:1rem;">
      <div style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);border-radius:var(--border-radius-md);padding:.7rem .8rem;"><div style="font-size:10px;font-weight:700;color:#10B981;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px;">⬆ En Çok</div><div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${sanitize(sorted[0][0])}</div><div style="font-size:11px;color:var(--color-text-secondary);">${(sorted[0][1]/60).toFixed(1)}sa</div></div>
      <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:var(--border-radius-md);padding:.7rem .8rem;"><div style="font-size:10px;font-weight:700;color:#EF4444;text-transform:uppercase;letter-spacing:.04em;margin-bottom:4px;">⬇ En Az</div><div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${sanitize(sorted[sorted.length-1][0])}</div><div style="font-size:11px;color:var(--color-text-secondary);">${(sorted[sorted.length-1][1]/60).toFixed(1)}sa</div></div>
    </div>`;
    html += `<div class="slbl">Ders Detayları</div>`;
    subjs.forEach(s => {
      const sq   = tl.filter(l=>l.subj===s).reduce((a,l)=>a+(l.q||0),    0);
      const sm   = tl.filter(l=>l.subj===s).reduce((a,l)=>a+(l.mins||0), 0);
      const sc   = tl.filter(l=>l.subj===s).reduce((a,l)=>a+(l.correct||0), 0);
      const sw   = tl.filter(l=>l.subj===s).reduce((a,l)=>a+(l.wrong||0),   0);
      const col  = SC[s] || '#888';
      html += `<div style="display:flex;align-items:center;gap:10px;padding:.7rem .9rem;margin-bottom:5px;background:var(--color-background-primary);border:1px solid var(--color-border-tertiary);border-left:4px solid ${col};border-radius:var(--border-radius-md);box-shadow:var(--shadow-sm);">
        <div style="flex:1;"><div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">${sanitize(s)}</div>
        <div style="font-size:11px;color:var(--color-text-secondary);margin-top:2px;">${sq} soru · ${(sm/60).toFixed(1)}sa${sc+sw>0?' · 📊 '+(sc-sw/4).toFixed(2)+' net':''}</div></div>
      </div>`;
    });
  }

  const pNet = pl.reduce((a,l)=>a+(l.correct||0),0) - pl.reduce((a,l)=>a+(l.wrong||0),0)/4;
  const qd   = pq ? Math.round((tq-pq)/pq*100) : null;
  const md   = pm ? Math.round((tm-pm)/pm*100) : null;
  const netd = pNet ? Math.round((totalNet-pNet)/Math.abs(pNet)*100) : null;
  html += `<div class="slbl" style="margin-top:.5rem;">Geçen Haftayla Kıyaslama</div><div class="card" style="margin-bottom:1.2rem;">`;
  html += cmpRow('Toplam Soru', pq+' soru', tq+' soru', tq>pq?'up':tq<pq?'dn':'same', qd!=null?(tq>=pq?'+':'')+qd+'%':'—');
  html += cmpRow('Toplam Net', pNet.toFixed(2)+' net', totalNet.toFixed(2)+' net', totalNet>pNet?'up':totalNet<pNet?'dn':'same', netd!=null?(totalNet>=pNet?'+':'')+netd+'%':'—');
  html += cmpRow('Çalışma Süresi', (pm/60).toFixed(1)+'sa', (tm/60).toFixed(1)+'sa', tm>pm?'up':tm<pm?'dn':'same', md!=null?(tm>=pm?'+':'')+md+'%':'—');
  html += `</div><div style="height:1rem;"></div>`;
  // filteredLog yukarıda hesaplandı (istatFilter state'e göre)
  const _istatEl = document.getElementById('study-istat-content'); _istatEl.innerHTML = filterHtml; _istatEl.innerHTML += html;

  // Heatmap ekle
  renderStudyHeatmap();

  destroyChart('si-daily');
  const ctxD = document.getElementById('si-daily');
  if (ctxD) {
    const dd = weeks.map(d => tl.filter(l=>l.date===d).reduce((a,l)=>a+l.q,0));
    chartInst['si-daily'] = new Chart(ctxD, { type:'bar', data:{ labels:DAYS_W, datasets:[{ label:'Soru', data:dd, backgroundColor:weeks.map(d=>d===todayStr()?activeColor:dimColor), borderRadius:6 }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ x:{grid:{display:false},ticks:{color:tCol,font:{size:11}}}, y:{grid:{color:gridCol},ticks:{color:tCol,font:{size:11},stepSize:20}} } } });
  }
  destroyChart('si-subj');
  const ctxS = document.getElementById('si-subj');
  if (ctxS && subjs.length) {
    const sd = subjs.map(s => tl.filter(l=>l.subj===s).reduce((a,l)=>a+l.q,0));
    chartInst['si-subj'] = new Chart(ctxS, { type:'bar', data:{ labels:subjs, datasets:[{ label:'Soru', data:sd, backgroundColor:subjs.map(s=>SC[s]||'#888'), borderRadius:6 }] }, options:{ responsive:true, maintainAspectRatio:false, plugins:{ legend:{display:false} }, scales:{ x:{grid:{display:false},ticks:{color:tCol,font:{size:11},maxRotation:30}}, y:{grid:{color:gridCol},ticks:{color:tCol,font:{size:11}}} } } });
  }
}

/* ---------- HAFTALIK HEDEF ---------- */
function loadWeeklyGoal() {
  weeklyGoalHours  = parseFloat(localStorage.getItem('app_weekly_goal')) || 0;
  weeklyGoalType   = localStorage.getItem('app_goal_type') || 'hours';
  const gb = localStorage.getItem('app_goal_bysubj');
  weeklyGoalBySubj = gb ? JSON.parse(gb) : {};
}

function saveGoal() {
  const type = document.querySelector('input[name="goal-type"]:checked')?.value || 'hours';
  weeklyGoalType = type;

  if (type === 'hours') {
    const val = parseFloat(document.getElementById('goal-hours').value);
    if (!val || val <= 0) return;
    weeklyGoalHours = val;
    weeklyGoalBySubj = {};
    localStorage.setItem('app_weekly_goal', val);
  } else {
    weeklyGoalHours = 0;
    weeklyGoalBySubj = {};
    const subjects = getSubjects();
    subjects.forEach(s => {
      const el  = document.getElementById(`goal-q-${s.replace(/\s/g,'_')}`);
      const val = parseInt(el ? el.value : 0) || 0;
      if (val > 0) weeklyGoalBySubj[s] = val;
    });
  }
  localStorage.setItem('app_goal_type',   weeklyGoalType);
  localStorage.setItem('app_goal_bysubj', JSON.stringify(weeklyGoalBySubj));
  closeMod('modal-goal');
  if (currentStudyTab === 'genel') renderStudyGenel();
  renderHomeGoalBars();
}

function openGoalModal() {
  const subjects = getSubjects();
  const weeks    = getWeekDates(0);
  const weekMins = studyLog.filter(l => l.date >= weeks[0] && l.date <= weeks[6]).reduce((a,l)=>a+l.mins,0);

  const info = document.getElementById('goal-current-info');
  if (info) info.textContent = `Bu hafta şimdiye kadar: ${(weekMins/60).toFixed(1)} saat çalıştın.`;

  // Modal içeriğini dinamik oluştur
  const container = document.getElementById('goal-modal-body');
  if (container) {
    const isHours = weeklyGoalType !== 'questions';
    let html = `
      <div class="fi" style="margin-bottom:.8rem;">
        <label style="font-size:13px;font-weight:700;color:var(--color-text-primary);margin-bottom:.5rem;display:block;">Hedef Türü</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <label style="display:flex;align-items:center;gap:8px;padding:.7rem .9rem;border:2px solid ${isHours?'var(--color-accent-primary)':'var(--color-border-secondary)'};border-radius:var(--border-radius-md);cursor:pointer;font-size:13px;font-weight:600;">
            <input type="radio" name="goal-type" value="hours" ${isHours?'checked':''} onchange="toggleGoalMode()" style="accent-color:var(--color-accent-primary);">
            ⏱ Saat Hedefi
          </label>
          <label style="display:flex;align-items:center;gap:8px;padding:.7rem .9rem;border:2px solid ${!isHours?'var(--color-accent-primary)':'var(--color-border-secondary)'};border-radius:var(--border-radius-md);cursor:pointer;font-size:13px;font-weight:600;">
            <input type="radio" name="goal-type" value="questions" ${!isHours?'checked':''} onchange="toggleGoalMode()" style="accent-color:var(--color-accent-primary);">
            📝 Soru Hedefi
          </label>
        </div>
      </div>
      <div id="goal-hours-section" style="display:${isHours?'block':'none'};">
        <div class="fi"><label>Haftalık hedef saat</label><input type="number" id="goal-hours" placeholder="örn. 20" min="1" max="168" value="${weeklyGoalHours||''}"/></div>
      </div>
      <div id="goal-questions-section" style="display:${!isHours?'block':'none'};">
        <div style="font-size:12px;font-weight:600;color:var(--color-text-secondary);margin-bottom:.6rem;">Derse göre haftalık soru hedefi:</div>
        ${subjects.map(s => {
          const key = s.replace(/\s/g,'_');
          const val = weeklyGoalBySubj[s] || '';
          const col = SC[s] || '#888';
          return `<div class="fi" style="margin-bottom:.4rem;">
            <label style="display:flex;align-items:center;gap:6px;">
              <span style="width:8px;height:8px;border-radius:2px;background:${col};display:inline-block;flex-shrink:0;"></span>${s}
            </label>
            <input type="number" id="goal-q-${key}" placeholder="Soru sayısı..." min="0" value="${val}" style="font-size:13px;"/>
          </div>`;
        }).join('')}
      </div>`;
    container.innerHTML = html;
  }

  document.getElementById('modal-goal').classList.add('open');
}

function toggleGoalMode() {
  const isHours = document.querySelector('input[name="goal-type"]:checked')?.value === 'hours';
  const hs = document.getElementById('goal-hours-section');
  const qs = document.getElementById('goal-questions-section');
  if (hs) hs.style.display = isHours ? 'block' : 'none';
  if (qs) qs.style.display = isHours ? 'none' : 'block';
  // Etiket sınırını güncelle
  document.querySelectorAll('input[name="goal-type"]').forEach(r => {
    r.closest('label').style.borderColor = r.checked ? 'var(--color-accent-primary)' : 'var(--color-border-secondary)';
  });
}

function renderWeeklyGoalCard(weekMins) {
  if (weeklyGoalType === 'questions' && Object.keys(weeklyGoalBySubj).length > 0) {
    const weeks    = getWeekDates(0);
    const weekLogs = studyLog.filter(l => l.date >= weeks[0] && l.date <= weeks[6]);
    const totalTarget = Object.values(weeklyGoalBySubj).reduce((a,v) => a+v, 0);
    // DÜZELTME: Her ders sadece kendi soru sayısını sayar
    const totalDone = Object.entries(weeklyGoalBySubj).reduce((acc, [subj]) =>
      acc + weekLogs.filter(l => l.subj === subj).reduce((a,l) => a+(l.q||0), 0), 0);
    const pct = totalTarget ? Math.min(100, Math.round(totalDone/totalTarget*100)) : 0;
    return `<div class="weekly-goal-card">
      <div class="wg-header">
        <div class="wg-title"><i class="ti ti-target" style="margin-right:5px;color:var(--color-accent-primary);"></i>Haftalık Soru Hedefi</div>
        <button class="wg-edit-btn" onclick="openGoalModal()"><i class="ti ti-edit"></i> Düzenle</button>
      </div>
      <div style="display:flex;align-items:flex-end;gap:8px;">
        <div><div class="wg-pct">${pct}%</div><div class="wg-sub">${totalDone} / ${totalTarget} soru</div></div>
        <div style="margin-left:auto;text-align:right;"><div style="font-size:14px;font-weight:700;color:${pct>=100?'#10B981':'var(--color-accent-primary)'};">${pct>=100?'🎉 Tamamlandı!':''}</div></div>
      </div>
      <div class="wg-bar"><div class="wg-fill" style="width:${pct}%;background:${pct>=100?'#10B981':'var(--color-accent-primary)'};"></div></div>
    </div>`;
  }

  if (!weeklyGoalHours) return `<div class="weekly-goal-card" style="display:flex;align-items:center;gap:12px;cursor:pointer;" onclick="openGoalModal()"><i class="ti ti-target" style="font-size:22px;color:var(--color-accent-primary);flex-shrink:0;"></i><div style="flex:1"><div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">Haftalık Hedef Belirle</div><div style="font-size:11px;font-weight:500;color:var(--color-text-secondary);margin-top:2px;">Saat veya soru hedefi seç</div></div><i class="ti ti-chevron-right" style="color:var(--color-text-tertiary);"></i></div>`;

  const goalMins  = weeklyGoalHours * 60;
  const pct       = Math.min(100, Math.round(weekMins/goalMins*100));
  const done      = weekMins >= goalMins;
  const remaining = Math.max(0, goalMins-weekMins);
  const fillColor = done ? '#10B981' : pct>=60 ? '#F59E0B' : 'var(--color-accent-primary)';
  const fillMsg   = done ? '🎉 Hedefe ulaştın!' : pct>=60 ? `${(remaining/60).toFixed(1)} saat kaldı — az kaldı!` : `${(remaining/60).toFixed(1)} saat kaldı`;
  return `<div class="weekly-goal-card"><div class="wg-header"><div class="wg-title"><i class="ti ti-target" style="margin-right:5px;color:var(--color-accent-primary);"></i>Haftalık Hedef</div><button class="wg-edit-btn" onclick="openGoalModal()"><i class="ti ti-edit"></i> Düzenle</button></div><div style="display:flex;align-items:flex-end;gap:8px;"><div><div class="wg-pct">${pct}%</div><div class="wg-sub">${fillMsg}</div></div><div style="margin-left:auto;text-align:right;"><div style="font-size:20px;font-weight:700;color:var(--color-text-primary);">${(weekMins/60).toFixed(1)}<span style="font-size:13px;font-weight:500;color:var(--color-text-secondary);">/${weeklyGoalHours}sa</span></div></div></div><div class="wg-bar"><div class="wg-fill" style="width:${pct}%;background:${fillColor};"></div></div></div>`;
}

/* ---------- GITHUB HEATMAP ---------- */
function renderStudyHeatmap() {
  const container = document.getElementById('study-istat-content');
  if (!container) return;

  const today   = todayStr();
  const WEEKS   = 17; // kaç hafta geriye gidilecek
  const DAYS    = WEEKS * 7;

  // Gün bazında toplam soru + dakika hesapla
  const dayMap  = {};
  studyLog.forEach(l => {
    if (!dayMap[l.date]) dayMap[l.date] = { q: 0, mins: 0 };
    dayMap[l.date].q    += l.q    || 0;
    dayMap[l.date].mins += l.mins || 0;
  });

  // Maksimum değer (renk skalası için)
  const maxQ = Math.max(1, ...Object.values(dayMap).map(d => d.q));

  // Başlangıç günü: haftanın Pazartesisi'nden WEEKS hafta önce
  const monday = getMonday(today);
  const start  = addDays(monday, -(WEEKS - 1) * 7);

  // Sütunlar: haftalar (sol→sağ)
  const cols = [];
  for (let w = 0; w < WEEKS; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      col.push(addDays(start, w * 7 + d));
    }
    cols.push(col);
  }

  // Ay etiketleri
  let monthLabels = '';
  let lastMonth   = -1;
  cols.forEach((col, wi) => {
    const m = parseInt(col[0].split('-')[1]);
    if (m !== lastMonth) {
      monthLabels += `<div class="heatmap-month-lbl" style="min-width:${15 * 1}px;">${MONTHS_S[m - 1]}</div>`;
      lastMonth = m;
    } else {
      monthLabels += `<div class="heatmap-month-lbl" style="min-width:15px;"></div>`;
    }
  });

  // Hücre renk seviyesi
  function lvl(ds) {
    const d = dayMap[ds];
    if (!d || d.q === 0) return 0;
    const r = d.q / maxQ;
    if (r < 0.2) return 1;
    if (r < 0.5) return 2;
    if (r < 0.8) return 3;
    return 4;
  }

  // Grid oluştur
  const dayLabels = ['P', '', 'Ç', '', 'C', '', 'P'];
  let gridHtml = `<div style="display:flex;">
    <div class="heatmap-day-labels">
      ${dayLabels.map(l => `<div class="heatmap-day-lbl">${l}</div>`).join('')}
    </div>
    <div class="heatmap-grid">`;

  cols.forEach(col => {
    gridHtml += `<div class="heatmap-col">`;
    col.forEach(ds => {
      const level    = lvl(ds);
      const isFuture = ds > today;
      const d        = dayMap[ds];
      const pomoDay  = parseInt(localStorage.getItem('app_pomo_day_' + ds) || '0');
      const tipText  = d
        ? `📅 ${ds} · 📝 ${d.q} soru · ⏱ ${d.mins} dk · 🍅 ${pomoDay} pomo`
        : `📅 ${ds} · Çalışma yok`;
      gridHtml += `<div class="heatmap-cell ${level > 0 ? 'lvl-' + level : ''}" ${isFuture ? 'style="opacity:.3;"' : ''} data-tip="${tipText}" onmouseenter="showHeatmapTip(event,this)" onmouseleave="hideHeatmapTip()"></div>`;
    });
    gridHtml += `</div>`;
  });
  gridHtml += `</div></div>`;

  // Legent
  const legendHtml = `<div class="heatmap-legend">
    <span>Az</span>
    <div class="heatmap-cell"></div>
    <div class="heatmap-cell lvl-1"></div>
    <div class="heatmap-cell lvl-2"></div>
    <div class="heatmap-cell lvl-3"></div>
    <div class="heatmap-cell lvl-4"></div>
    <span>Çok</span>
  </div>`;

  // DOM'a ekle (istat content'in başına)
  const heatDiv = document.createElement('div');
  heatDiv.innerHTML = `<div class="slbl">📅 Çalışma Takvimi (${WEEKS} Hafta)</div>
    <div class="heatmap-wrap anim-fade-in">
      <div class="heatmap-month-labels">${monthLabels}</div>
      ${gridHtml}
      ${legendHtml}
    </div>`;
  container.insertBefore(heatDiv, container.firstChild);
}

/* ---------- HEATMAP TOOLTIP ---------- */
let _htTip = null;
function showHeatmapTip(e, el) {
  hideHeatmapTip();
  const text = el.getAttribute('data-tip');
  if (!text) return;
  const tip = document.createElement('div');
  tip.id = 'heatmap-tooltip';
  tip.style.cssText = `position:fixed;background:var(--color-background-primary);border:1px solid var(--color-border-secondary);border-radius:10px;padding:6px 10px;font-size:11px;font-weight:600;color:var(--color-text-primary);box-shadow:0 4px 16px rgba(0,0,0,.12);z-index:9999;pointer-events:none;max-width:220px;line-height:1.5;white-space:nowrap;transform:translateY(-6px);`;
  tip.textContent = text;
  document.body.appendChild(tip);
  _htTip = tip;
  const r = el.getBoundingClientRect();
  let left = r.left + r.width/2 - tip.offsetWidth/2;
  let top  = r.top - tip.offsetHeight - 6;
  if (top < 0) top = r.bottom + 6;
  if (left < 4) left = 4;
  if (left + tip.offsetWidth > window.innerWidth - 4) left = window.innerWidth - tip.offsetWidth - 4;
  tip.style.left = left + 'px';
  tip.style.top  = top  + 'px';
}
function hideHeatmapTip() {
  if (_htTip) { _htTip.remove(); _htTip = null; }
  const old = document.getElementById('heatmap-tooltip');
  if (old) old.remove();
}
