// ============================================================
// pages/profile.js  —  Profil sistemi v2 (sekmeli, profesyonel)
// ============================================================

/* ---------- VERİ ---------- */
function getProfile() {
  try { return JSON.parse(localStorage.getItem('app_profile') || 'null'); } catch { return null; }
}
function saveProfile(p) { localStorage.setItem('app_profile', JSON.stringify(p)); }
function isLoggedIn()   { return !!getProfile(); }

/* ---------- XP / SEVİYE ---------- */
const XP_TABLE = [0,100,250,450,700,1000,1400,1900,2500,3200,4000,5000,6200,7600,9200,11000,13000,15500,18500,22000];
function getXP() { return parseInt(localStorage.getItem('app_xp') || '0'); }
function addXP(amount) {
  const cur  = getXP();
  const next = cur + amount;
  localStorage.setItem('app_xp', next);
  const oldLv = calcLevel(cur), newLv = calcLevel(next);
  if (newLv > oldLv) showLevelUpToast(newLv);
  return next;
}
function calcLevel(xp) {
  for (let i = XP_TABLE.length - 1; i >= 0; i--) if (xp >= XP_TABLE[i]) return i + 1;
  return 1;
}
function getLevelData() {
  const xp  = getXP();
  const lv  = calcLevel(xp);
  const cur = XP_TABLE[lv - 1] || 0;
  const nxt = XP_TABLE[lv]     || XP_TABLE[XP_TABLE.length - 1];
  const pct = Math.min(100, Math.round((xp - cur) / (nxt - cur) * 100));
  return { xp, lv, cur, nxt, pct };
}
function showLevelUpToast(lv) {
  const toast = document.createElement('div');
  toast.style.cssText = `position:fixed;bottom:80px;left:50%;transform:translateX(-50%) scale(.8);background:linear-gradient(135deg,#6366F1,#8B5CF6);border-radius:20px;padding:.9rem 1.4rem;box-shadow:0 12px 32px rgba(99,102,241,.4);z-index:9999;display:flex;align-items:center;gap:12px;font-family:var(--font-sans);opacity:0;transition:all .4s cubic-bezier(.34,1.56,.64,1);`;
  toast.innerHTML = `<span style="font-size:28px;">⭐</span><div><div style="font-size:13px;font-weight:800;color:#fff;">Seviye Atladın!</div><div style="font-size:12px;color:rgba(255,255,255,.85);">Seviye ${lv} • Tebrikler!</div></div>`;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '1'; toast.style.transform = 'translateX(-50%) scale(1)'; }, 50);
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 400); }, 3500);
}

/* ---------- SON SYNC ---------- */
function getLastSync() { return localStorage.getItem('app_last_sync') || null; }
function setLastSync()  { localStorage.setItem('app_last_sync', new Date().toISOString()); }

/* ---------- ANA RENDER ---------- */
let currentProfileTab = 'bilgi';

function renderProfile() {
  const container = document.getElementById('profile-content');
  if (!container) return;
  const p = getProfile();
  if (!p) { renderProfileLogin(container); return; }
  renderProfileTabs(container, p);
}

/* ---------- GİRİŞ / KAYIT EKRANI ---------- */
function renderProfileLogin(container) {
  const hasAcc = !!localStorage.getItem('app_profile_registered');
  container.innerHTML = `
    <div style="text-align:center;padding:2.5rem 0 1.5rem;">
      <div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#6366F1,#8B5CF6);margin:0 auto 1rem;display:flex;align-items:center;justify-content:center;font-size:36px;box-shadow:0 8px 20px rgba(99,102,241,.3);">👤</div>
      <div style="font-size:20px;font-weight:800;color:var(--color-text-primary);margin-bottom:.3rem;">${hasAcc ? 'Tekrar Hoş Geldin!' : 'Profil Oluştur'}</div>
      <div style="font-size:13px;color:var(--color-text-secondary);">${hasAcc ? 'Giriş yaparak verilerine ulaş' : 'Tüm verilerini güvende tut'}</div>
    </div>
    <div id="prf-tabs" style="display:flex;border-bottom:1px solid var(--color-border-tertiary);margin-bottom:1.2rem;">
      <button id="prf-tab-login"    onclick="showPrfTab('login')"    class="prf-auth-tab ${hasAcc?'act':''}">Giriş Yap</button>
      <button id="prf-tab-register" onclick="showPrfTab('register')" class="prf-auth-tab ${!hasAcc?'act':''}">Kayıt Ol</button>
    </div>
    <div id="prf-form-login" style="display:${hasAcc?'block':'none'};">
      <div class="fi"><label>E-posta</label><input type="email" id="prf-l-email" placeholder="ornek@mail.com" autocomplete="email"/></div>
      <div class="fi"><label>Şifre</label><div style="position:relative;"><input type="password" id="prf-l-pass" placeholder="••••••••" style="padding-right:44px;" autocomplete="current-password"/><button onclick="togglePrfPass('prf-l-pass',this)" type="button" class="prf-eye-btn"><i class="ti ti-eye"></i></button></div></div>
      <div id="prf-l-err" class="prf-err" style="display:none;"></div>
      <button class="btn-p" onclick="doLogin()"><i class="ti ti-login"></i> Giriş Yap</button>
      <button onclick="showForgotPass()" type="button" class="prf-link-btn">Şifremi Unuttum</button>
    </div>
    <div id="prf-form-register" style="display:${!hasAcc?'block':'none'};">
      <div class="row2">
        <div class="fi"><label>Ad</label><input type="text" id="prf-r-name" placeholder="Adın"/></div>
        <div class="fi"><label>Soyad</label><input type="text" id="prf-r-sur" placeholder="Soyadın"/></div>
      </div>
      <div class="fi"><label>E-posta</label><input type="email" id="prf-r-email" placeholder="ornek@mail.com" autocomplete="email"/></div>
      <div class="fi"><label>Şifre</label><div style="position:relative;"><input type="password" id="prf-r-pass" placeholder="En az 6 karakter" style="padding-right:44px;" autocomplete="new-password"/><button onclick="togglePrfPass('prf-r-pass',this)" type="button" class="prf-eye-btn"><i class="ti ti-eye"></i></button></div></div>
      <div class="fi"><label>Sınav Türü</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
          <button id="prf-exam-kpss" onclick="selectPrfExam('KPSS',this)" class="exam-type-btn ${typeof APP_EXAM_TYPE!=='undefined'&&APP_EXAM_TYPE==='KPSS'?'act':''}">🏛 KPSS</button>
          <button id="prf-exam-yks"  onclick="selectPrfExam('YKS',this)"  class="exam-type-btn ${typeof APP_EXAM_TYPE!=='undefined'&&APP_EXAM_TYPE==='YKS'?'act':''}">📚 YKS</button>
        </div>
      </div>
      <div class="fi" style="margin-top:.5rem;">
        <label>Profil Fotoğrafı <span style="font-size:10px;color:var(--color-text-tertiary);">(isteğe bağlı)</span></label>
        <div style="display:flex;align-items:center;gap:12px;margin-top:6px;">
          <div id="prf-avatar-preview" class="prf-avatar-sm">👤</div>
          <label class="btn-s" style="cursor:pointer;flex:1;text-align:center;"><i class="ti ti-camera"></i> Fotoğraf Seç<input type="file" id="prf-avatar-input" accept="image/*" style="display:none;" onchange="previewAvatar(event)"/></label>
        </div>
      </div>
      <div id="prf-r-err" class="prf-err" style="display:none;"></div>
      <button class="btn-p" onclick="doRegister()"><i class="ti ti-user-plus"></i> Hesap Oluştur</button>
    </div>
    <div style="height:1.5rem;"></div>`;
}

/* ---------- SEKMELİ DASHBOARD ---------- */
function renderProfileTabs(container, p) {
  const ld  = getLevelData();
  const tabs = [
    { id:'bilgi',  icon:'ti-user',        label:'Profil' },
    { id:'rozetler', icon:'ti-trophy',    label:'Rozetler' },
    { id:'istat',  icon:'ti-chart-bar',   label:'İstatistik' },
    { id:'sync',   icon:'ti-cloud',       label:'Senkron' },
    { id:'hesap',  icon:'ti-settings',    label:'Hesap' },
  ];

  const tabBarHtml = tabs.map(t =>
    `<button class="prf-tab ${currentProfileTab===t.id?'act':''}" onclick="switchProfileTab('${t.id}')">
      <i class="ti ${t.icon}"></i><span>${t.label}</span>
    </button>`
  ).join('');

  container.innerHTML = `
    <!-- Profil özet başlık -->
    <div class="prf-hero">
      <div class="prf-hero-avatar">${p.avatar ? `<img src="${p.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>` : '👤'}</div>
      <div class="prf-hero-info">
        <div class="prf-hero-name">${sanitize(p.name)} ${sanitize(p.surname||'')}</div>
        <div class="prf-hero-email">${sanitize(p.email)}</div>
        <div class="prf-hero-badge">${p.examType==='KPSS'?'🏛 KPSS':'📚 YKS'}</div>
      </div>
      <div class="prf-hero-level">
        <div class="prf-lv-num">Lv.${ld.lv}</div>
        <div class="prf-lv-bar"><div class="prf-lv-fill" style="width:${ld.pct}%;"></div></div>
        <div class="prf-lv-xp">${ld.xp} XP</div>
      </div>
    </div>
    <!-- Sekme çubuğu -->
    <div class="prf-tab-bar">${tabBarHtml}</div>
    <!-- Sekme içerikleri -->
    <div id="prf-tab-content" style="padding:.8rem 1.2rem 0;"></div>`;

  renderCurrentProfileTab(p);
}

function switchProfileTab(tab) {
  currentProfileTab = tab;
  const p = getProfile(); if (!p) return;
  document.querySelectorAll('.prf-tab').forEach(b => b.classList.toggle('act', b.getAttribute('onclick').includes(`'${tab}'`)));
  renderCurrentProfileTab(p);
}

function renderCurrentProfileTab(p) {
  const el = document.getElementById('prf-tab-content');
  if (!el) return;
  if      (currentProfileTab === 'bilgi')    renderPrfBilgi(el, p);
  else if (currentProfileTab === 'rozetler') renderPrfRozetler(el);
  else if (currentProfileTab === 'istat')    renderPrfIstat(el);
  else if (currentProfileTab === 'sync')     renderPrfSync(el);
  else if (currentProfileTab === 'hesap')    renderPrfHesap(el, p);
}

/* ── PROFİL BİLGİLERİ ── */
function renderPrfBilgi(el, p) {
  const joinDate  = p.createdAt  ? new Date(p.createdAt).toLocaleDateString('tr-TR')  : '—';
  const loginDate = p.lastLogin  ? new Date(p.lastLogin).toLocaleDateString('tr-TR')  : '—';
  el.innerHTML = `
    <div class="slbl">Kişisel Bilgiler</div>
    <div class="card" style="margin-bottom:1rem;">
      <div class="fi" style="margin-top:.5rem;margin-bottom:.8rem;">
        <label>Profil Fotoğrafı</label>
        <div style="display:flex;align-items:center;gap:12px;margin-top:6px;">
          <div id="prf-edit-avatar-preview" class="prf-avatar-sm" style="width:56px;height:56px;font-size:26px;">${p.avatar?`<img src="${p.avatar}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>`:'👤'}</div>
          <label class="btn-s" style="cursor:pointer;flex:1;text-align:center;"><i class="ti ti-camera"></i> Değiştir<input type="file" id="prf-edit-avatar-input" accept="image/*" style="display:none;" onchange="previewEditAvatar(event)"/></label>
        </div>
      </div>
      <div class="row2">
        <div class="fi"><label>Ad</label><input type="text" id="prf-edit-name" value="${sanitize(p.name)}"/></div>
        <div class="fi"><label>Soyad</label><input type="text" id="prf-edit-sur" value="${sanitize(p.surname||'')}"/></div>
      </div>
      <div class="fi"><label>E-posta</label><input type="email" id="prf-edit-email" value="${sanitize(p.email)}"/></div>
      <div class="fi"><label>Sınav Türü</label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
          <button id="prf-edit-kpss" onclick="selectPrfEditExam('KPSS',this)" class="exam-type-btn ${p.examType==='KPSS'?'act':''}">🏛 KPSS</button>
          <button id="prf-edit-yks"  onclick="selectPrfEditExam('YKS',this)"  class="exam-type-btn ${p.examType==='YKS'?'act':''}">📚 YKS</button>
        </div>
      </div>
      <button class="btn-p" onclick="saveProfileEdit()" style="margin-top:.5rem;"><i class="ti ti-check"></i> Kaydet</button>
    </div>
    <div class="slbl">Hesap Bilgileri</div>
    <div class="card" style="margin-bottom:1rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;padding:.4rem 0;border-bottom:1px solid var(--color-border-tertiary);">
        <span style="font-size:12px;color:var(--color-text-secondary);">Üyelik Tarihi</span>
        <span style="font-size:12px;font-weight:600;color:var(--color-text-primary);">${joinDate}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:.4rem 0;">
        <span style="font-size:12px;color:var(--color-text-secondary);">Son Giriş</span>
        <span style="font-size:12px;font-weight:600;color:var(--color-text-primary);">${loginDate}</span>
      </div>
    </div>
    <button class="btn-s" style="border-color:#EF4444;color:#EF4444;width:100%;" onclick="doLogout()"><i class="ti ti-logout"></i> Çıkış Yap</button>
    <div style="height:1rem;"></div>`;
  window._prfEditExamType = p.examType;
  window._prfEditAvatar   = p.avatar || null;
}

/* ── ROZETLER ── */
function renderPrfRozetler(el) {
  if (typeof ACHIEVEMENTS === 'undefined') {
    el.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--color-text-tertiary);">Rozetler yükleniyor...</div>`;
    return;
  }
  const stats    = typeof getAchievementStats === 'function' ? getAchievementStats() : {};
  const unlocked = typeof checkNewAchievements === 'function' ? checkNewAchievements() : [];
  const total    = ACHIEVEMENTS.length;
  const done     = unlocked.length;
  const pct      = Math.round(done / total * 100);
  const cats     = [...new Set(ACHIEVEMENTS.map(a => a.cat))];
  const catLbls  = {};  // Yeni rozetler zaten tam kategori adı içeriyor (icon dahil)

  let html = `<div style="background:linear-gradient(135deg,#6366F1,#8B5CF6);border-radius:var(--border-radius-lg);padding:1rem;margin-bottom:1rem;text-align:center;">
    <div style="font-size:13px;font-weight:700;color:rgba(255,255,255,.85);margin-bottom:.3rem;">Rozetler</div>
    <div style="font-size:24px;font-weight:800;color:#fff;">${done} / ${total}</div>
    <div style="height:5px;background:rgba(255,255,255,.2);border-radius:99px;overflow:hidden;margin:.5rem 0 .3rem;"><div style="height:100%;width:${pct}%;background:#fff;border-radius:99px;transition:width .6s;"></div></div>
    <div style="font-size:11px;color:rgba(255,255,255,.7);">%${pct} tamamlandı</div>
  </div>`;

  cats.forEach(cat => {
    const catAchs = ACHIEVEMENTS.filter(a => a.cat === cat);
    html += `<div class="slbl">${cat}</div><div class="ach-grid">`;
    catAchs.forEach(a => {
      const isUnlocked = unlocked.includes(a.id);
      const val  = a.val ? a.val(stats) : 0;
      const prog = Math.min(100, Math.round(val / (a.total||1) * 100));
      html += `<div class="ach-card ${isUnlocked?'unlocked':'locked'}">
        ${isUnlocked?'<div class="ach-unlock-badge">✓</div>':''}
        <div class="ach-icon">${a.icon}</div>
        <div class="ach-title">${a.title}</div>
        <div class="ach-desc">${a.desc}</div>
        ${!isUnlocked?`<div class="ach-prog-wrap"><div class="ach-prog-bar"><div class="ach-prog-fill" style="width:${prog}%;"></div></div><div class="ach-prog-lbl">${val} / ${a.total}</div></div>`:''}
      </div>`;
    });
    html += `</div>`;
  });
  html += `<div style="height:1rem;"></div>`;
  el.innerHTML = html;
}

/* ── İSTATİSTİKLER + HEATMAP ── */
function renderPrfIstat(el) {
  const totalQ    = studyLog.reduce((a,l) => a+(l.q||0), 0);
  const totalMins = studyLog.reduce((a,l) => a+(l.mins||0), 0);
  const streak    = typeof getStreak === 'function' ? getStreak() : 0;
  const pomoTotal = parseInt(localStorage.getItem('app_pomo_total')||'0') + pomoSessions;

  // En çok çalışılan ders
  const subjMins  = {};
  studyLog.forEach(l => { subjMins[l.subj] = (subjMins[l.subj]||0) + (l.mins||0); });
  const topSubj   = Object.entries(subjMins).sort((a,b)=>b[1]-a[1])[0];

  // En uzun seri (tüm zamanlar)
  const longestStreak = parseInt(localStorage.getItem('app_longest_streak')||'0');
  if (streak > longestStreak) localStorage.setItem('app_longest_streak', streak);
  const bestStreak = Math.max(streak, longestStreak);

  // En verimli gün
  const dayTotals = {};
  studyLog.forEach(l => { dayTotals[l.date] = (dayTotals[l.date]||0) + (l.q||0); });
  const bestDay = Object.entries(dayTotals).sort((a,b)=>b[1]-a[1])[0];

  const statCards = [
    { icon:'⏱', val: totalMins >= 60 ? (totalMins/60).toFixed(1)+'sa' : totalMins+'dk', lbl:'Toplam Süre', col:'#8B5CF6' },
    { icon:'📝', val: totalQ,             lbl:'Toplam Soru',   col:'var(--color-accent-primary)' },
    { icon:'🍅', val: pomoTotal,          lbl:'Toplam Pomo',   col:'#EF4444' },
    { icon:'📋', val: examLog.length,     lbl:'Toplam Deneme', col:'#F59E0B' },
    { icon:'🔥', val: bestStreak+' gün',  lbl:'En Uzun Seri',  col:'#F97316' },
    { icon:'🏆', val: topSubj ? sanitize(topSubj[0]) : '—', lbl:'En Çok Ders', col:'#10B981' },
    { icon:'📅', val: bestDay ? fmtDate(bestDay[0]) : '—', lbl:'En Verimli Gün', col:'#06B6D4' },
    { icon:'⭐', val: getLevelData().xp+' XP', lbl:'Toplam XP', col:'#EC4899' },
  ];

  let html = `<div class="slbl">Genel İstatistikler</div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:1rem;">`;
  statCards.forEach(c => {
    html += `<div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.75rem .8rem;display:flex;align-items:center;gap:8px;">
      <div style="font-size:20px;flex-shrink:0;">${c.icon}</div>
      <div style="min-width:0;">
        <div style="font-size:15px;font-weight:800;color:${c.col};line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${c.val}</div>
        <div style="font-size:10px;color:var(--color-text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:.04em;margin-top:2px;">${c.lbl}</div>
      </div>
    </div>`;
  });
  html += `</div>`;

  // Heatmap — renderStudyHeatmap() doğrudan HTML döndürüyor
  html += `<div class="slbl">Çalışma Haritası</div>`;
  html += renderStudyHeatmap();

  html += `<div style="height:1rem;"></div>`;
  el.innerHTML = html;
}

/* ── SENKRONİZASYON ── */
function renderPrfSync(el) {
  const last  = getLastSync();
  const lastStr = last ? new Date(last).toLocaleString('tr-TR') : 'Henüz senkronize edilmedi';
  const online = navigator.onLine;

  el.innerHTML = `
    <div class="card" style="margin-bottom:1rem;">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:.8rem;">
        <div style="width:10px;height:10px;border-radius:50%;background:${online?'#10B981':'#EF4444'};flex-shrink:0;"></div>
        <div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">${online?'Çevrimiçi':'Çevrimdışı'}</div>
      </div>
      <div style="font-size:11px;color:var(--color-text-secondary);margin-bottom:.3rem;">Son Senkronizasyon</div>
      <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);margin-bottom:1rem;">${lastStr}</div>
      <div style="display:inline-flex;align-items:center;gap:5px;background:${last?'rgba(16,185,129,.08)':'rgba(245,158,11,.08)'};border:1px solid ${last?'rgba(16,185,129,.25)':'rgba(245,158,11,.25)'};border-radius:8px;padding:5px 10px;font-size:12px;font-weight:600;color:${last?'#10B981':'#F59E0B'};margin-bottom:1rem;">
        <i class="ti ti-${last?'check':'clock'}"></i> ${last?'Güncel':'Bekliyor'}
      </div>
      <button class="btn-p" onclick="doManualSync(this)" ${!online?'disabled':''} style="opacity:${online?1:.5};">
        <i class="ti ti-cloud-upload"></i> Şimdi Senkronize Et
      </button>
    </div>
    <div class="card" style="margin-bottom:1rem;">
      <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);margin-bottom:.5rem;"><i class="ti ti-info-circle" style="color:var(--color-accent-primary);margin-right:5px;"></i>Senkronizasyon Hakkında</div>
      <div style="font-size:12px;color:var(--color-text-secondary);line-height:1.6;">
        Veriler şu an yalnızca bu cihazda saklanmaktadır (LocalStorage + IndexedDB).<br><br>
        Bulut senkronizasyonu yakında Firebase entegrasyonuyla aktif olacak. Şu an manuel yedek alabilirsin.
      </div>
      <button class="btn-s" style="margin-top:.8rem;" onclick="switchS('backup',null)"><i class="ti ti-file-export"></i> Yedek Al</button>
    </div>
    <div style="height:1rem;"></div>`;
}

function doManualSync(btn) {
  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="ti ti-loader-2" style="animation:spin 1s linear infinite;"></i> Senkronize ediliyor...'; }
  setTimeout(() => {
    setLastSync();
    if (typeof saveData === 'function') saveData();
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ti ti-cloud-upload"></i> Şimdi Senkronize Et'; }
    renderPrfSync(document.getElementById('prf-tab-content'));
  }, 1200);
}

/* ── HESAP AYARLARI ── */
function renderPrfHesap(el, p) {
  el.innerHTML = `
    <div class="slbl">Şifre Değiştir</div>
    <div class="card" style="margin-bottom:1rem;">
      <div class="fi"><label>Mevcut Şifre</label><input type="password" id="prf-cp" placeholder="••••••••"/></div>
      <div class="fi"><label>Yeni Şifre</label><input type="password" id="prf-np" placeholder="En az 6 karakter"/></div>
      <div id="prf-pass-err" class="prf-err" style="display:none;"></div>
      <button class="btn-s" style="border-color:var(--color-accent-primary);color:var(--color-accent-primary);" onclick="changePassword()"><i class="ti ti-lock"></i> Güncelle</button>
    </div>
    <div class="slbl">Sınav Tarihi</div>
    <div class="card" style="margin-bottom:1rem;">
      <div class="fi"><label>Sınav Tarihi (YYYY-MM-DD)</label><input type="date" id="prf-exam-date" value="${localStorage.getItem('app_exam_date')||''}" style="cursor:pointer;" onclick="this.showPicker&&this.showPicker()"/></div>
      <button class="btn-s" onclick="saveExamDate()" style="border-color:var(--color-accent-primary);color:var(--color-accent-primary);"><i class="ti ti-calendar"></i> Kaydet</button>
    </div>
    <div class="slbl">Tehlikeli Bölge</div>
    <div class="card" style="margin-bottom:1rem;">
      <div class="backup-row">
        <div class="backup-info"><div class="backup-title"><i class="ti ti-logout" style="color:#EF4444;"></i> Çıkış Yap</div><div class="backup-sub">Veriler bu cihazda kalır</div></div>
        <button class="btn-s" style="width:auto;padding:8px 14px;border-color:#EF4444;color:#EF4444;" onclick="doLogout()">Çıkış</button>
      </div>
    </div>
    <div style="height:1rem;"></div>`;
}

function saveExamDate() {
  const val = document.getElementById('prf-exam-date')?.value;
  if (val) localStorage.setItem('app_exam_date', val);
  else localStorage.removeItem('app_exam_date');
  if (typeof renderExamCountdown === 'function') renderExamCountdown();
  alert('Sınav tarihi kaydedildi!');
}

/* ---------- YARDIMCI FONKSİYONLAR ---------- */
function showPrfTab(tab) {
  ['login','register'].forEach(t => {
    const f = document.getElementById(`prf-form-${t}`);
    const b = document.getElementById(`prf-tab-${t}`);
    if (f) f.style.display = t === tab ? 'block' : 'none';
    if (b) { b.style.color = t===tab?'var(--color-accent-primary)':'var(--color-text-tertiary)'; b.style.borderBottomColor = t===tab?'var(--color-accent-primary)':'transparent'; }
  });
}

function previewAvatar(event) {
  const file = event.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    window._prfAvatar = e.target.result;
    const p = document.getElementById('prf-avatar-preview');
    if (p) p.innerHTML = `<img src="${e.target.result}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>`;
  };
  reader.readAsDataURL(file);
}

function previewEditAvatar(event) {
  const file = event.target.files[0]; if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    window._prfEditAvatar = e.target.result;
    const p = document.getElementById('prf-edit-avatar-preview');
    if (p) p.innerHTML = `<img src="${e.target.result}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;"/>`;
  };
  reader.readAsDataURL(file);
}

let _prfRegExamType = null;
function selectPrfExam(type, el) {
  _prfRegExamType = type;
  document.querySelectorAll('#prf-form-register .exam-type-btn').forEach(b => b.classList.remove('act'));
  el.classList.add('act');
}
function selectPrfEditExam(type, el) {
  window._prfEditExamType = type;
  ['prf-edit-kpss','prf-edit-yks'].forEach(id => document.getElementById(id)?.classList.remove('act'));
  el.classList.add('act');
}

function doRegister() {
  const name    = document.getElementById('prf-r-name')?.value.trim();
  const surname = document.getElementById('prf-r-sur')?.value.trim();
  const email   = document.getElementById('prf-r-email')?.value.trim().toLowerCase();
  const pass    = document.getElementById('prf-r-pass')?.value;
  const examT   = _prfRegExamType || (typeof APP_EXAM_TYPE !== 'undefined' ? APP_EXAM_TYPE : null);
  const errEl   = document.getElementById('prf-r-err');
  const showErr = msg => { if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; } };

  if (!name)    return showErr('Ad gerekli.');
  if (!email || !email.includes('@')) return showErr('Geçerli e-posta gir.');
  if (!pass || pass.length < 6) return showErr('Şifre en az 6 karakter.');
  if (!examT) return showErr('Sınav türü seç.');

  // E-posta daha kayıtlı mı kontrol et
  const accounts = JSON.parse(localStorage.getItem('app_accounts') || '{}');
  if (accounts[email]) return showErr('Bu e-posta zaten kayıtlı. Giriş yap.');

  const passHash = btoa(unescape(encodeURIComponent(pass)));
  const profile  = { name, surname: surname||'', email, passHash, examType: examT,
                     avatar: window._prfAvatar || null,
                     createdAt: new Date().toISOString(), lastLogin: new Date().toISOString() };

  // Hesabı global accounts'a kaydet
  const profileKey = 'app_profile_' + btoa(email);
  accounts[email] = { passHash, profileKey };
  localStorage.setItem('app_accounts', JSON.stringify(accounts));
  // Profili hem genel key'e HEM de hesaba özgü key'e kaydet
  localStorage.setItem('app_profile',  JSON.stringify(profile));
  localStorage.setItem(profileKey,      JSON.stringify(profile)); // ← BUG FIX: unique key'e de kaydet
  localStorage.setItem('app_profile_registered', '1');
  localStorage.setItem('app_current_email', email);

  if (typeof setExamType === 'function') setExamType(examT);
  if (typeof updateSubjectSelects === 'function') updateSubjectSelects();
  addXP(50);
  window._prfAvatar = null;
  renderProfile();
}

function doLogin() {
  const email  = document.getElementById('prf-l-email')?.value.trim().toLowerCase();
  const pass   = document.getElementById('prf-l-pass')?.value;
  const errEl  = document.getElementById('prf-l-err');
  const showErr = msg => { if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; } };

  if (!email || !email.includes('@')) return showErr('Geçerli e-posta gir.');
  if (!pass) return showErr('Şifre gir.');

  // Önce global accounts'a bak
  const accounts = JSON.parse(localStorage.getItem('app_accounts') || '{}');
  const acc = accounts[email];
  const passHash = btoa(unescape(encodeURIComponent(pass)));

  if (!acc) {
    // Eski kayıt yöntemi uyumluluğu — doğrudan app_profile'a bak
    const stored = getProfile();
    if (!stored || stored.email !== email) return showErr('Hesap bulunamadı. Önce kayıt ol.');
    if (stored.passHash !== passHash) return showErr('Şifre yanlış.');
    // Eski kaydı yeni sisteme migrate et
    accounts[email] = { passHash: stored.passHash };
    localStorage.setItem('app_accounts', JSON.stringify(accounts));
    stored.lastLogin = new Date().toISOString();
    saveProfile(stored);
    localStorage.setItem('app_current_email', email);
    if (typeof setExamType === 'function' && stored.examType) setExamType(stored.examType);
    renderProfile();
    return;
  }

  if (acc.passHash !== passHash) return showErr('Şifre yanlış.');

  // Giriş başarılı — profili yükle
  const stored = getProfile();
  if (stored && stored.email === email) {
    // Profil zaten var, sadece güncelle
    stored.lastLogin = new Date().toISOString();
    saveProfile(stored);
  } else {
    // Başka hesap profilini yükle (profil key'ine göre)
    const profileKey = acc.profileKey;
    if (profileKey) {
      const savedProfile = localStorage.getItem(profileKey);
      if (savedProfile) {
        const p = JSON.parse(savedProfile);
        p.lastLogin = new Date().toISOString();
        saveProfile(p);
        localStorage.setItem(profileKey, JSON.stringify(p));
      } else {
        // İlk kayıt sonrası unique key yoksa migrate et
        const pOld = JSON.parse(localStorage.getItem('app_profile')||'null');
        if (pOld && pOld.email === email) {
          pOld.lastLogin = new Date().toISOString();
          saveProfile(pOld);
          localStorage.setItem(profileKey, JSON.stringify(pOld));
        }
      }
    }
  }
  localStorage.setItem('app_current_email', email);
  const p = getProfile();
  if (p && typeof setExamType === 'function' && p.examType) setExamType(p.examType);
  if (typeof updateSubjectSelects === 'function') updateSubjectSelects();

  // Kullanıcıya ait yedek veriyi geri yükle
  _restoreUserData(email);

  renderProfile();
  renderHome();
}

function doLogout() {
  if (!confirm('Çıkış yapılacak. Veriler bu cihazdan silinecek. Devam et?')) return;

  // Mevcut profilin verisini e-posta'ya özgü key'e yedekle
  const p = getProfile();
  if (p && p.email) {
    const profileKey = 'app_profile_' + btoa(p.email);
    localStorage.setItem(profileKey, JSON.stringify(p));
    // Kullanıcı verilerini de yedekle
    const backup = {
      tasks: localStorage.getItem('app_tasks'),
      schedule: localStorage.getItem('app_schedule'),
      studyLog: localStorage.getItem('app_studylog'),
      examLog: localStorage.getItem('app_examlog'),
      pomoLog: localStorage.getItem('app_pomolog'),
      weeklyGoal: localStorage.getItem('app_weekly_goal'),
      goalType: localStorage.getItem('app_goal_type'),
      goalBySubj: localStorage.getItem('app_goal_bysubj'),
      achievements: localStorage.getItem('app_achievements'),
      xp: localStorage.getItem('app_xp'),
      pomoTotal: localStorage.getItem('app_pomo_total'),
    };
    localStorage.setItem('app_backup_' + btoa(p.email), JSON.stringify(backup));
  }

  // Uygulama verilerini temizle (hesap bilgilerini değil)
  const keysToKeep = ['app_accounts', 'app_profile_registered', 'app_dark_mode',
                      'app_exam_type', 'app_exam_date', 'app_pomo_day'];
  // Dinamik keys (profil ve backup backupları koru)
  const allKeys = Object.keys(localStorage);
  allKeys.forEach(k => {
    if (!keysToKeep.includes(k) &&
        !k.startsWith('app_profile_') &&
        !k.startsWith('app_backup_') &&
        !k.startsWith('app_accounts')) {
      localStorage.removeItem(k);
    }
  });

  // Global state'i tamamen sıfırla
  tasks = []; schedule = []; studyLog = []; examLog = [];
  pomoLog = []; recurSeries = []; weeklyGoalHours = 0;
  weeklyGoalType = 'hours'; weeklyGoalBySubj = {};
  pomoSessions = 0; pomoFocusMins = 0; pomoSessionsInCycle = 0;

  currentProfileTab = 'bilgi';
  // Home'u temizle — ders/görev kartlarını sıfırla
  const homeList = document.getElementById('home-list');
  if (homeList) homeList.innerHTML = '';
  const homeMini = document.getElementById('home-mini-cards');
  if (homeMini) homeMini.innerHTML = '';
  renderProfile();
  renderHome();
}

function saveProfileEdit() {
  const p = getProfile(); if (!p) return;
  const name    = document.getElementById('prf-edit-name')?.value.trim();
  const surname = document.getElementById('prf-edit-sur')?.value.trim();
  const email   = document.getElementById('prf-edit-email')?.value.trim().toLowerCase();
  if (!name || !email) { alert('Ad ve e-posta zorunlu.'); return; }
  p.name     = name; p.surname = surname||''; p.email = email;
  p.examType = window._prfEditExamType || p.examType;
  if (window._prfEditAvatar !== undefined) p.avatar = window._prfEditAvatar;
  saveProfile(p);
  if (typeof setExamType === 'function') setExamType(p.examType);
  if (typeof updateSubjectSelects === 'function') updateSubjectSelects();
  renderProfile();
  alert('Profil güncellendi!');
}

function changePassword() {
  const p = getProfile(); if (!p) return;
  const curP  = document.getElementById('prf-cp')?.value;
  const newP  = document.getElementById('prf-np')?.value;
  const errEl = document.getElementById('prf-pass-err');
  const showErr = msg => { if (errEl) { errEl.textContent = msg; errEl.style.display = 'block'; } };
  if (btoa(unescape(encodeURIComponent(curP))) !== p.passHash) return showErr('Mevcut şifre yanlış.');
  if (!newP || newP.length < 6) return showErr('Yeni şifre en az 6 karakter.');
  p.passHash = btoa(unescape(encodeURIComponent(newP)));
  saveProfile(p);
  ['prf-cp','prf-np'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
  errEl.style.display = 'none';
  alert('Şifre güncellendi!');
}

function _restoreUserData(email) {
  const backupKey = 'app_backup_' + btoa(email);
  const backup    = JSON.parse(localStorage.getItem(backupKey) || 'null');
  if (!backup) return;
  if (backup.tasks)      { localStorage.setItem('app_tasks',        backup.tasks);      tasks       = JSON.parse(backup.tasks); }
  if (backup.schedule)   { localStorage.setItem('app_schedule',     backup.schedule);   schedule    = JSON.parse(backup.schedule); }
  if (backup.studyLog)   { localStorage.setItem('app_studylog',     backup.studyLog);   studyLog    = JSON.parse(backup.studyLog); }
  if (backup.examLog)    { localStorage.setItem('app_examlog',      backup.examLog);    examLog     = JSON.parse(backup.examLog); }
  if (backup.pomoLog)    { localStorage.setItem('app_pomolog',      backup.pomoLog);    pomoLog     = JSON.parse(backup.pomoLog); }
  if (backup.weeklyGoal) { localStorage.setItem('app_weekly_goal',  backup.weeklyGoal); weeklyGoalHours = parseFloat(backup.weeklyGoal)||0; }
  if (backup.goalType)   { localStorage.setItem('app_goal_type',    backup.goalType);   weeklyGoalType  = backup.goalType; }
  if (backup.goalBySubj) { localStorage.setItem('app_goal_bysubj',  backup.goalBySubj); weeklyGoalBySubj = JSON.parse(backup.goalBySubj)||{}; }
  if (backup.achievements) localStorage.setItem('app_achievements', backup.achievements);
  if (backup.xp)           localStorage.setItem('app_xp',           backup.xp);
  if (backup.pomoTotal)    localStorage.setItem('app_pomo_total',    backup.pomoTotal);
}

function showForgotPass() {
  const email = prompt('Kayıtlı e-posta adresini gir:');
  if (!email) return;
  const emailNorm = email.trim().toLowerCase();
  const accounts = JSON.parse(localStorage.getItem('app_accounts') || '{}');
  const p = getProfile();

  const found = accounts[emailNorm] || (p && p.email === emailNorm ? p : null);
  if (!found) { alert('Bu e-posta ile kayıtlı hesap bulunamadı.'); return; }

  const code = Math.floor(1000 + Math.random() * 9000);
  const entered = prompt(`Güvenlik kodu: ${code}\n\nBu kodu girerek şifreni sıfırlayabilirsin:`);
  if (String(entered) !== String(code)) { alert('Kod yanlış.'); return; }

  const tmp = emailNorm.split('@')[0] + Math.floor(100 + Math.random()*900);
  const newHash = btoa(unescape(encodeURIComponent(tmp)));

  // Accounts güncelle
  if (accounts[emailNorm]) accounts[emailNorm].passHash = newHash;
  localStorage.setItem('app_accounts', JSON.stringify(accounts));

  // Profil güncelle
  if (p && p.email === emailNorm) {
    p.passHash = newHash;
    saveProfile(p);
  }

  alert(`Şifren sıfırlandı!\nGeçici şifre: ${tmp}\n\nGiriş yaptıktan sonra şifreni değiştir.`);
}

function togglePrfPass(inputId, btn) {
  const inp = document.getElementById(inputId); if (!inp) return;
  const show = inp.type === 'password';
  inp.type = show ? 'text' : 'password';
  btn.innerHTML = `<i class="ti ti-${show?'eye-off':'eye'}"></i>`;
}

// GitHub benzeri çalışma ısı haritası — DÜZELTME: DOM'a değil HTML string döner
function renderStudyHeatmap() {
  const today  = todayStr();
  const days   = 84;
  const counts = {};
  studyLog.forEach(l => { counts[l.date] = (counts[l.date]||0) + (l.q||0) + (l.mins||0); });
  const max = Math.max(1, ...Object.values(counts));

  let html = '<div style="overflow-x:auto;padding-bottom:4px;margin-bottom:1rem;">';
  html += '<div style="font-size:10px;font-weight:700;color:var(--color-text-secondary);margin-bottom:8px;text-transform:uppercase;letter-spacing:.05em;">Son 12 Hafta</div>';
  html += '<div style="display:grid;grid-template-columns:repeat(84,1fr);gap:2px;min-width:280px;">';

  for (let i = days - 1; i >= 0; i--) {
    const d   = addDays(today, -i);
    const v   = counts[d] || 0;
    const pct = v / max;
    const bg  = v===0 ? 'var(--color-background-secondary)' : pct<.25 ? '#BBF7D0' : pct<.5 ? '#4ADE80' : pct<.75 ? '#16A34A' : '#14532D';
    const lbl = d.slice(5) + (v ? ` — ${v} aktivite` : ' — boş');
    html += `<div title="${lbl}" style="aspect-ratio:1;border-radius:2px;background:${bg};"></div>`;
  }
  html += '</div><div style="display:flex;align-items:center;gap:4px;margin-top:6px;font-size:10px;color:var(--color-text-tertiary);">Az ';
  ['#BBF7D0','#4ADE80','#16A34A','#14532D'].forEach(c => { html += `<div style="width:10px;height:10px;border-radius:2px;background:${c};"></div>`; });
  html += ' Çok</div></div>';
  return html;
}

// Saatlik otomatik senkronizasyon
if (!window._syncInterval) {
  window._syncInterval = setInterval(() => {
    if (typeof saveData === 'function') saveData();
    setLastSync();
  }, 3600000);
}

// İnternet gelince senkronize et
window.addEventListener('online', () => {
  if (typeof saveData === 'function') saveData();
  setLastSync();
});
