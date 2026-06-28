// ============================================================
// pages/pomodoro.js
// ============================================================

let pomoMode      = 'work';
let pomoRunning   = false;
let pomoSecsLeft  = 1500;
let pomoTotalSecs = 1500;
let pomoInterval  = null;
// pomoSessions, pomoFocusMins, pomoLog, pomoSessionsInCycle → app.js'de tanımlı (global)
let POMO               = { work: 25, short: 5, long: 15 };

function getPomoTree(sessions) {
  const labels = ['Henüz başlamadı','Filizleniyorsun...','Büyüyorsun!','İyi gidiyorsun!','Güçlü ağaç!','Orman oluyor!','Efsane seri! 🚀'];
  const i = Math.min(sessions, labels.length - 1);
  return { lbl: labels[i], level: i };
}

// SVG ağaç — seans ilerledikçe büyür, zamana göre de büyür
function buildTreeSVG(sessionsDone, secsLeft, totalSecs) {
  const progress = totalSecs > 0 ? 1 - (secsLeft / totalSecs) : 0; // 0→1
  const baseLevel = Math.min(sessionsDone, 6); // 0-6
  const growPct   = Math.min(1, baseLevel / 6 + progress * (1 / 7)); // kümülatif büyüme
  const g         = growPct; // 0→1

  // Zemin
  const groundY = 110;
  // Gövde yüksekliği: 4px → 55px
  const trunkH  = Math.round(4 + g * 51);
  const trunkW  = Math.round(4 + g * 8);
  const trunkY  = groundY - trunkH;
  // Taç büyüklüğü
  const canopyR = Math.round(g * 42);
  const canopyY = trunkY - Math.round(g * 10);

  // Renk: sarı-yeşil → koyu yeşil
  const green = g < 0.3 ? '#A3E635' : g < 0.6 ? '#22C55E' : '#16A34A';

  let svg = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" width="120" height="120" style="overflow:visible;">`;
  // Zemin şeridi
  svg += `<ellipse cx="60" cy="${groundY+4}" rx="${20+g*30}" ry="5" fill="#D4D4D4" opacity=".35"/>`;
  // Gövde
  if (trunkH > 0) svg += `<rect x="${60-trunkW/2}" y="${trunkY}" width="${trunkW}" height="${trunkH+4}" rx="${Math.round(trunkW/2)}" fill="#92400E" style="transition:all .8s ease"/>`;
  // Taç
  if (canopyR > 4) {
    // Alt daire
    svg += `<circle cx="60" cy="${canopyY+10}" r="${canopyR}" fill="${green}" style="transition:all .8s ease"/>`;
    // Orta daire
    svg += `<circle cx="60" cy="${canopyY}" r="${Math.round(canopyR*.85)}" fill="${green}" style="transition:all .8s ease"/>`;
    // Üst daire (daha açık)
    svg += `<circle cx="60" cy="${canopyY-Math.round(canopyR*.5)}" r="${Math.round(canopyR*.65)}" fill="${g>.4?'#4ADE80':'#BEF264'}" style="transition:all .8s ease"/>`;
    // Işıltı
    if (g > 0.7) svg += `<circle cx="${60-canopyR*.25}" cy="${canopyY-canopyR*.35}" r="${Math.round(canopyR*.18)}" fill="rgba(255,255,255,.3)"/>`;
  }
  // Küçük fide (başlangıç)
  if (g < 0.12) svg += `<ellipse cx="60" cy="90" rx="6" ry="4" fill="#86EFAC"/>`;
  svg += `</svg>`;
  return svg;
}

function renderPomoTo(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const treeInfo = getPomoTree(pomoSessions);
  const turSay   = Math.floor(pomoSessions / 4);
  let html = `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:1rem;">
    <div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.65rem .5rem;text-align:center;">
      <div style="font-size:18px;margin-bottom:2px;">🍅</div>
      <div style="font-size:20px;font-weight:800;color:var(--color-accent-primary);line-height:1.1;">${pomoSessions}</div>
      <div style="font-size:10px;font-weight:600;color:var(--color-text-tertiary);text-transform:uppercase;letter-spacing:.04em;margin-top:2px;">Seans</div>
    </div>
    <div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.65rem .5rem;text-align:center;">
      <div style="font-size:18px;margin-bottom:2px;">⏱</div>
      <div style="font-size:20px;font-weight:800;color:#8B5CF6;line-height:1.1;">${pomoFocusMins}</div>
      <div style="font-size:10px;font-weight:600;color:var(--color-text-tertiary);text-transform:uppercase;letter-spacing:.04em;margin-top:2px;">Dakika</div>
    </div>
    <div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.65rem .5rem;text-align:center;">
      <div style="font-size:18px;margin-bottom:2px;">🔄</div>
      <div style="font-size:20px;font-weight:800;color:#10B981;line-height:1.1;">${turSay}</div>
      <div style="font-size:10px;font-weight:600;color:var(--color-text-tertiary);text-transform:uppercase;letter-spacing:.04em;margin-top:2px;">Tur</div>
    </div>
  </div>`;

  // Ağaç SVG
  html += `<div class="pomo-tree-wrap" id="pomo-tree-container">
    ${buildTreeSVG(pomoSessions, pomoSecsLeft, pomoTotalSecs)}
    <div class="pomo-tree-text">${treeInfo.lbl}</div>
  </div>`;

  // Döngü noktaları
  let dots = '';
  for (let i = 0; i < 4; i++) {
    const cls = i < pomoSessionsInCycle ? 'done' :
                (i === pomoSessionsInCycle && pomoMode === 'work' && pomoRunning ? 'cur' : '');
    dots += `<div class="pdot ${cls}"></div>`;
  }
  dots += `<div class="pdot-long ${pomoSessionsInCycle >= 4 ? 'done' : ''}"></div>`;
  html += `<div class="pomo-dots">${dots}</div>`;

  // Timer kartı
  html += `<div class="card" style="text-align:center;margin-bottom:1.2rem;padding:1.5rem 1rem;">`;
  html += `<select id="pomo-subj-sel" onchange="updatePomoDurations()" class="btn-s" style="margin-bottom:16px;width:100%;font-weight:600;font-size:14px;padding:10px;">
    <option value="default" ${POMO.work===25?'selected':''}>Standart Seans (25 dk)</option>
    <option value="soz"     ${POMO.work===40?'selected':''}>Sözel Seans (Tarih - 40 dk)</option>
    <option value="mat"     ${POMO.work===50?'selected':''}>Sayısal Seans (Mat - 50 dk)</option>
  </select>`;

  html += `<div class="tab-row" style="margin-bottom:1.5rem;">
    <button class="tr-tab ${pomoMode==='work' ?'act':''}" onclick="setPomoMode('work')">Çalışma</button>
    <button class="tr-tab ${pomoMode==='short'?'act':''}" onclick="setPomoMode('short')">Kısa Mola</button>
    <button class="tr-tab ${pomoMode==='long' ?'act':''}" onclick="setPomoMode('long')">Uzun Mola</button>
  </div>`;

  const stroke = pomoMode==='work' ? 'var(--color-accent-primary)' :
                 pomoMode==='short' ? '#10B981' : '#8B5CF6';
  const circ = 2 * Math.PI * 70;
  const off  = circ * (1 - pomoSecsLeft / pomoTotalSecs);

  html += `<div class="pomo-ring-wrap">
    <svg width="160" height="160" viewBox="0 0 160 160">
      <circle fill="none" stroke="var(--color-border-tertiary)" stroke-width="10" cx="80" cy="80" r="70"/>
      <circle fill="none" stroke="${stroke}" stroke-width="10" stroke-linecap="round"
        cx="80" cy="80" r="70" id="pomo-ring"
        stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}"
        style="transform:rotate(-90deg);transform-origin:80px 80px;transition:stroke-dashoffset .5s linear"/>
    </svg>
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center">
      <div class="pomo-time" id="pomo-time">${pad(Math.floor(pomoSecsLeft/60))}:${pad(pomoSecsLeft%60)}</div>
      <div class="pomo-sub"  id="pomo-state">Hazır</div>
    </div>
  </div>`;

  html += `<div style="font-size:11px;color:var(--color-text-tertiary);margin-bottom:.6rem;">
    ${pomoMode==='work' ? 'Bitince otomatik kısa mola başlar' : 'Bitince otomatik çalışmaya geçer'}
  </div>`;

  html += `<div class="pctrls">
    <button class="pb" onclick="resetPomo()"  aria-label="Sıfırla"><i class="ti ti-refresh"></i></button>
    <button class="pb pp" id="pomo-play" onclick="togglePomo()" aria-label="Başlat/Durdur">
      <i class="ti ti-player-${pomoRunning ? 'pause' : 'play-filled'}"></i>
    </button>
    <button class="pb" onclick="skipPomo()"   aria-label="Atla"><i class="ti ti-player-skip-forward"></i></button>
  </div></div>`;

  // Geçmiş
  html += `<div style="display:flex;align-items:center;justify-content:space-between;margin:.8rem 0 .4rem;">
    <div class="slbl" style="margin:0;">Bugünkü Seans Geçmişi</div>
    ${pomoLog.length ? `<button onclick="clearTodayPomoLog()" style="background:none;border:none;cursor:pointer;font-size:11px;font-weight:600;color:var(--color-text-tertiary);font-family:var(--font-sans);display:flex;align-items:center;gap:3px;"><i class="ti ti-trash" style="font-size:13px;"></i> Bugünkü Geçmişi Sil</button>` : ''}
  </div>`;
  if (!pomoLog.length) {
    html += `<div style="text-align:center;padding:.8rem 0;color:var(--color-text-tertiary);font-size:13px;">
      <i class="ti ti-clock-off" style="font-size:24px;display:block;margin-bottom:6px;"></i>Henüz seans tamamlanmadı.</div>`;
  } else {
    pomoLog.slice(0, 10).forEach(l => {
      html += `<div class="log-item">
        <div class="log-dot" style="background:${l.type==='work'?'var(--color-accent-primary)':'#10B981'};width:12px;height:12px;"></div>
        <span style="flex:1;font-size:13px;font-weight:600;color:var(--color-text-primary)">${sanitize(l.label)}</span>
        <span style="font-size:11px;font-weight:500;color:var(--color-text-tertiary)"><i class="ti ti-clock"></i> ${l.time}</span>
      </div>`;
    });
  }
  html += `<div style="height:1rem;"></div>`;
  container.innerHTML = html;
}

/* --- Kontroller --- */
function togglePomo()   { pomoRunning ? pausePomo() : startPomo(); }

let _pomoStartLock = false;
function startPomo() {
  if (pomoRunning) return;            // zaten çalışıyorsa yeni interval açma
  if (_pomoStartLock) return;         // race condition koruması
  _pomoStartLock = true;
  setTimeout(() => { _pomoStartLock = false; }, 300); // 300ms sonra kilidi aç
  clearInterval(pomoInterval);        // her koşulda önce temizle
  pomoInterval = null;
  requestNotificationPermission();
  pomoRunning = true;
  document.querySelectorAll('#pomo-play').forEach(el =>
    el.innerHTML = '<i class="ti ti-player-pause"></i>');
  document.querySelectorAll('#pomo-state').forEach(st =>
    st.textContent = pomoMode==='work' ? 'Odaklanılıyor...' :
                     pomoMode==='short' ? 'Kısa Mola' : 'Uzun Mola');
  pomoInterval = setInterval(() => {
    if (!pomoRunning) { clearInterval(pomoInterval); pomoInterval = null; return; }
    pomoSecsLeft--;
    updatePomoDisp();
    if (pomoSecsLeft <= 0) pomoFinished();
  }, 1000);
}

function pausePomo() {
  clearInterval(pomoInterval);
  pomoInterval = null;
  pomoRunning = false;
  document.querySelectorAll('#pomo-play').forEach(el =>
    el.innerHTML = '<i class="ti ti-player-play-filled"></i>');
  document.querySelectorAll('#pomo-state').forEach(st => st.textContent = 'Duraklatıldı');
}

function resetPomo() {
  clearInterval(pomoInterval);
  pomoInterval  = null;
  pomoRunning   = false;
  pomoSecsLeft  = POMO[pomoMode] * 60;
  pomoTotalSecs = pomoSecsLeft;
  if (currentStudyTab === 'pomo') renderPomoTo('pomo-content2');
}

function skipPomo() {
  clearInterval(pomoInterval);
  pomoInterval = null;
  pomoRunning  = false;
  pomoFinished();
}

function setPomoMode(m) {
  if (pomoRunning) return;
  clearInterval(pomoInterval);
  pomoInterval  = null;
  pomoMode      = m;
  pomoSecsLeft  = POMO[m] * 60;
  pomoTotalSecs = pomoSecsLeft;
  if (currentStudyTab === 'pomo') renderPomoTo('pomo-content2');
}

function updatePomoDurations() {
  const sel = document.getElementById('pomo-subj-sel');
  if (!sel) return;
  if      (sel.value === 'soz') POMO.work = 40;
  else if (sel.value === 'mat') POMO.work = 50;
  else                           POMO.work = 25;
  if (!pomoRunning) { pomoSecsLeft = POMO[pomoMode] * 60; pomoTotalSecs = pomoSecsLeft; }
}

function updatePomoDisp() {
  const m = Math.floor(pomoSecsLeft / 60), s = pomoSecsLeft % 60;
  document.querySelectorAll('#pomo-time').forEach(el => el.textContent = `${pad(m)}:${pad(s)}`);
  const circ = 2 * Math.PI * 70;
  const off  = circ * (1 - pomoSecsLeft / pomoTotalSecs);
  document.querySelectorAll('#pomo-ring').forEach(r => r.setAttribute('stroke-dashoffset', off.toFixed(1)));

  // Ağaç SVG güncelle (sadece çalışma seansında)
  if (pomoMode === 'work') {
    const treeWrap = document.getElementById('pomo-tree-container');
    if (treeWrap) {
      treeWrap.innerHTML = buildTreeSVG(pomoSessions, pomoSecsLeft, pomoTotalSecs) +
        `<div class="pomo-tree-text">${getPomoTree(pomoSessions).lbl}</div>`;
    }
  }

  // Home widget güncelle
  const hw = document.getElementById('home-pomo-live');
  if (hw && pomoRunning) {
    const lbl = pomoMode==='work' ? 'Odak seansı devam ediyor' :
                pomoMode==='short' ? 'Kısa mola' : 'Uzun mola';
    hw.innerHTML = `<div class="home-pomo-live" onclick="switchS('study',document.querySelector('.nb[aria-label=Dersler]'));setTimeout(()=>switchStudyTab('pomo'),60);">
      <span style="font-size:20px;">🍅</span>
      <div style="flex:1;"><div class="hpl-time">${pad(m)}:${pad(s)}</div><div class="hpl-lbl">${lbl}</div></div>
      <span style="font-size:10px;font-weight:700;padding:3px 8px;border-radius:6px;background:var(--color-accent-primary);color:#fff;">CANLI</span>
    </div>`;
  }
}

function pomoFinished() {
  clearInterval(pomoInterval);
  pomoRunning = false;
  if (pomoMode === 'work') {
    pomoSessions++;
    pomoFocusMins += POMO.work;
    pomoSessionsInCycle++;
    pomoLog.unshift({ type:'work', label:`${POMO.work}dk Çalışma Seansı`, time: new Date().toTimeString().slice(0,5) });
    sendNotification('Odak Süresi Bitti', `${POMO.work} dk tamamlandı. ${pomoSessionsInCycle>=4?'Uzun mola!':'Kısa mola başlıyor...'}`);
    if (typeof addXP === 'function') addXP(20);
    if (pomoSessionsInCycle >= 4) { pomoSessionsInCycle = 0; _autoSwitch('long'); }
    else _autoSwitch('short');
  } else {
    pomoLog.unshift({ type:'brk', label:`${POMO[pomoMode]}dk ${pomoMode==='short'?'Kısa':'Uzun'} Mola`, time: new Date().toTimeString().slice(0,5) });
    sendNotification('Mola Bitti', 'Tekrar odaklanma vakti!');
    _autoSwitch('work');
  }
  if (pomoLog.length > 20) pomoLog = pomoLog.slice(0, 20);
  saveData();
  if (typeof trackPomoTotal === 'function') trackPomoTotal();
  try {
    const c = new (window.AudioContext||window.webkitAudioContext)();
    const o = c.createOscillator(), g = c.createGain();
    o.connect(g); g.connect(c.destination);
    o.frequency.value = 880;
    g.gain.setValueAtTime(0.3, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.6);
    o.start(); o.stop(c.currentTime + 0.6);
  } catch(e) {}
  if (currentStudyTab === 'pomo') renderPomoTo('pomo-content2');
  renderHome();
}

function clearTodayPomoLog() {
  if (!confirm('Bugünkü seans geçmişi ve istatistikler sıfırlanacak. Devam?')) return;
  pomoLog             = [];
  pomoSessions        = 0;
  pomoFocusMins       = 0;
  pomoSessionsInCycle = 0;
  saveData();
  if (currentStudyTab === 'pomo') renderPomoTo('pomo-content2');
}

function _autoSwitch(mode) {
  clearInterval(pomoInterval);
  pomoInterval  = null;
  pomoRunning   = false;
  pomoMode      = mode;
  pomoSecsLeft  = POMO[mode] * 60;
  pomoTotalSecs = pomoSecsLeft;
  if (currentStudyTab === 'pomo') renderPomoTo('pomo-content2');
  // Kısa gecikme ile başlat — aynı tick'te interval açmayı önle
  setTimeout(() => { if (!pomoRunning) startPomo(); }, 1500);
}
