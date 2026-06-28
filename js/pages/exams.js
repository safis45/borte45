// ============================================================
// pages/exams.js  —  Deneme sınavı takibi
// ============================================================

// examLog → app.js'de tanımlı (global)
let examType = 'TYT';

function selExamType(type) {
  examType = type;
  document.getElementById('exam-fields-tyt').style.display  = type==='TYT'  ? 'block' : 'none';
  document.getElementById('exam-fields-ayt').style.display  = type==='AYT'  ? 'block' : 'none';
  document.getElementById('exam-fields-kpss').style.display = type==='KPSS' ? 'block' : 'none';
  ['exam-tyt-btn','exam-ayt-btn','exam-kpss-btn'].forEach(id =>
    document.getElementById(id)?.classList.remove('act'));
  document.getElementById(`exam-${type.toLowerCase()}-btn`)?.classList.add('act');
  calcExamNets();
}

// D/W → net hesapla ve önizle
function calcExamNets() {
  function net(cId, wId) {
    const c = parseFloat(document.getElementById(cId)?.value) || 0;
    const w = parseFloat(document.getElementById(wId)?.value) || 0;
    return parseFloat((c - w/4).toFixed(2));
  }
  if (examType === 'TYT') {
    const nets = {
      tur: net('ex-tyt-tur-c','ex-tyt-tur-w'),
      mat: net('ex-tyt-mat-c','ex-tyt-mat-w'),
      fen: net('ex-tyt-fen-c','ex-tyt-fen-w'),
      sos: net('ex-tyt-sos-c','ex-tyt-sos-w'),
    };
    const total = Object.values(nets).reduce((a,v)=>a+v,0);
    const p = document.getElementById('ex-tyt-preview');
    if (p && total > 0) { p.style.display='block'; p.innerHTML=`🎯 Toplam Net: <strong>${total.toFixed(2)}</strong> &nbsp;·&nbsp; Tür:${nets.tur} Mat:${nets.mat} Fen:${nets.fen} Sos:${nets.sos}`; }
    else if (p) p.style.display='none';
  } else if (examType === 'AYT') {
    const nets = {
      mat: net('ex-ayt-mat-c','ex-ayt-mat-w'), fiz: net('ex-ayt-fiz-c','ex-ayt-fiz-w'),
      kim: net('ex-ayt-kim-c','ex-ayt-kim-w'), bio: net('ex-ayt-bio-c','ex-ayt-bio-w'),
      tar: net('ex-ayt-tar-c','ex-ayt-tar-w'), cog: net('ex-ayt-cog-c','ex-ayt-cog-w'),
      ede: net('ex-ayt-ede-c','ex-ayt-ede-w'), fel: net('ex-ayt-fel-c','ex-ayt-fel-w'),
    };
    const total = Object.values(nets).reduce((a,v)=>a+v,0);
    const p = document.getElementById('ex-ayt-preview');
    if (p && total > 0) { p.style.display='block'; p.innerHTML=`🎯 Toplam Net: <strong>${total.toFixed(2)}</strong>`; }
    else if (p) p.style.display='none';
  } else if (examType === 'KPSS') {
    const nets = {
      tur: net('ex-kpss-tur-c','ex-kpss-tur-w'), mat: net('ex-kpss-mat-c','ex-kpss-mat-w'),
      tar: net('ex-kpss-tar-c','ex-kpss-tar-w'), cog: net('ex-kpss-cog-c','ex-kpss-cog-w'),
      vat: net('ex-kpss-vat-c','ex-kpss-vat-w'), gun: net('ex-kpss-gun-c','ex-kpss-gun-w'),
    };
    const total = Object.values(nets).reduce((a,v)=>a+v,0);
    const p = document.getElementById('ex-kpss-preview');
    if (p && total > 0) { p.style.display='block'; p.innerHTML=`🎯 Toplam Net: <strong>${total.toFixed(2)}</strong> &nbsp;·&nbsp; Tür:${nets.tur} Mat:${nets.mat} Tar:${nets.tar} Coğ:${nets.cog} Vat:${nets.vat} Gün:${nets.gun}`; }
    else if (p) p.style.display='none';
  }
}

function getNum(id) { return parseFloat(document.getElementById(id)?.value) || 0; }
function getDYNet(cId, wId) { const c=getNum(cId), w=getNum(wId); return parseFloat((c-w/4).toFixed(2)); }

let editingExamId = null;

function editExam(id) {
  const ex = examLog.find(e => e.id === id); if (!ex) return;
  editingExamId = id;
  examType = ex.type;
  openModal('exam', null);
  selExamType(ex.type);
  setTimeout(() => {
    const setV = (sel, v) => { const el = document.getElementById(sel); if (el && v !== undefined) el.value = v; };
    setV('ex-date', ex.date); setV('ex-name', ex.name||''); setV('ex-note', ex.note||'');
    const raw = ex; // raw D/W values stored directly
    if (ex.type === 'TYT') {
      setV('ex-tyt-tur-c', raw.raw_c_tyt_tur); setV('ex-tyt-tur-w', raw.raw_w_tyt_tur);
      setV('ex-tyt-mat-c', raw.raw_c_tyt_mat); setV('ex-tyt-mat-w', raw.raw_w_tyt_mat);
      setV('ex-tyt-fen-c', raw.raw_c_tyt_fen); setV('ex-tyt-fen-w', raw.raw_w_tyt_fen);
      setV('ex-tyt-sos-c', raw.raw_c_tyt_sos); setV('ex-tyt-sos-w', raw.raw_w_tyt_sos);
    } else if (ex.type === 'AYT') {
      setV('ex-ayt-mat-c', raw.raw_c_ayt_mat); setV('ex-ayt-mat-w', raw.raw_w_ayt_mat);
      setV('ex-ayt-fiz-c', raw.raw_c_ayt_fiz); setV('ex-ayt-fiz-w', raw.raw_w_ayt_fiz);
      setV('ex-ayt-kim-c', raw.raw_c_ayt_kim); setV('ex-ayt-kim-w', raw.raw_w_ayt_kim);
      setV('ex-ayt-bio-c', raw.raw_c_ayt_bio); setV('ex-ayt-bio-w', raw.raw_w_ayt_bio);
      setV('ex-ayt-tar-c', raw.raw_c_ayt_tar); setV('ex-ayt-tar-w', raw.raw_w_ayt_tar);
      setV('ex-ayt-cog-c', raw.raw_c_ayt_cog); setV('ex-ayt-cog-w', raw.raw_w_ayt_cog);
      setV('ex-ayt-ede-c', raw.raw_c_ayt_ede); setV('ex-ayt-ede-w', raw.raw_w_ayt_ede);
      setV('ex-ayt-fel-c', raw.raw_c_ayt_fel); setV('ex-ayt-fel-w', raw.raw_w_ayt_fel);
    } else if (ex.type === 'KPSS') {
      setV('ex-kpss-tur-c', raw.raw_c_kpss_tur); setV('ex-kpss-tur-w', raw.raw_w_kpss_tur);
      setV('ex-kpss-mat-c', raw.raw_c_kpss_mat); setV('ex-kpss-mat-w', raw.raw_w_kpss_mat);
      setV('ex-kpss-tar-c', raw.raw_c_kpss_tar); setV('ex-kpss-tar-w', raw.raw_w_kpss_tar);
      setV('ex-kpss-cog-c', raw.raw_c_kpss_cog); setV('ex-kpss-cog-w', raw.raw_w_kpss_cog);
      setV('ex-kpss-vat-c', raw.raw_c_kpss_vat); setV('ex-kpss-vat-w', raw.raw_w_kpss_vat);
      setV('ex-kpss-gun-c', raw.raw_c_kpss_gun); setV('ex-kpss-gun-w', raw.raw_w_kpss_gun);
      setV('ex-kpss-sure', ex.duration);
    }
    const mt = document.querySelector('#modal-exam .mt');
    if (mt) mt.textContent = 'Deneme Düzenle';
    calcExamNets();
  }, 120);
}

function saveExam() {
  const date = document.getElementById('ex-date').value;
  const name = document.getElementById('ex-name').value.trim();
  const note = document.getElementById('ex-note').value.trim();
  if (!date) return;

  function rc(id) { return parseFloat(document.getElementById(id)?.value) || 0; }
  function dn(cId,wId) { const c=rc(cId),w=rc(wId); return parseFloat((c-w/4).toFixed(2)); }

  let nets = {}, rawData = {}, duration = 0;
  if (examType === 'TYT') {
    nets = { tur:dn('ex-tyt-tur-c','ex-tyt-tur-w'), mat:dn('ex-tyt-mat-c','ex-tyt-mat-w'), fen:dn('ex-tyt-fen-c','ex-tyt-fen-w'), sos:dn('ex-tyt-sos-c','ex-tyt-sos-w') };
    rawData = { raw_c_tyt_tur:rc('ex-tyt-tur-c'), raw_w_tyt_tur:rc('ex-tyt-tur-w'), raw_c_tyt_mat:rc('ex-tyt-mat-c'), raw_w_tyt_mat:rc('ex-tyt-mat-w'), raw_c_tyt_fen:rc('ex-tyt-fen-c'), raw_w_tyt_fen:rc('ex-tyt-fen-w'), raw_c_tyt_sos:rc('ex-tyt-sos-c'), raw_w_tyt_sos:rc('ex-tyt-sos-w') };
  } else if (examType === 'AYT') {
    nets = { mat:dn('ex-ayt-mat-c','ex-ayt-mat-w'), fiz:dn('ex-ayt-fiz-c','ex-ayt-fiz-w'), kim:dn('ex-ayt-kim-c','ex-ayt-kim-w'), bio:dn('ex-ayt-bio-c','ex-ayt-bio-w'), tar:dn('ex-ayt-tar-c','ex-ayt-tar-w'), cog:dn('ex-ayt-cog-c','ex-ayt-cog-w'), ede:dn('ex-ayt-ede-c','ex-ayt-ede-w'), fel:dn('ex-ayt-fel-c','ex-ayt-fel-w') };
    rawData = { raw_c_ayt_mat:rc('ex-ayt-mat-c'), raw_w_ayt_mat:rc('ex-ayt-mat-w'), raw_c_ayt_fiz:rc('ex-ayt-fiz-c'), raw_w_ayt_fiz:rc('ex-ayt-fiz-w'), raw_c_ayt_kim:rc('ex-ayt-kim-c'), raw_w_ayt_kim:rc('ex-ayt-kim-w'), raw_c_ayt_bio:rc('ex-ayt-bio-c'), raw_w_ayt_bio:rc('ex-ayt-bio-w'), raw_c_ayt_tar:rc('ex-ayt-tar-c'), raw_w_ayt_tar:rc('ex-ayt-tar-w'), raw_c_ayt_cog:rc('ex-ayt-cog-c'), raw_w_ayt_cog:rc('ex-ayt-cog-w'), raw_c_ayt_ede:rc('ex-ayt-ede-c'), raw_w_ayt_ede:rc('ex-ayt-ede-w'), raw_c_ayt_fel:rc('ex-ayt-fel-c'), raw_w_ayt_fel:rc('ex-ayt-fel-w') };
  } else if (examType === 'KPSS') {
    nets = { tur:dn('ex-kpss-tur-c','ex-kpss-tur-w'), mat:dn('ex-kpss-mat-c','ex-kpss-mat-w'), tar:dn('ex-kpss-tar-c','ex-kpss-tar-w'), cog:dn('ex-kpss-cog-c','ex-kpss-cog-w'), vat:dn('ex-kpss-vat-c','ex-kpss-vat-w'), gun:dn('ex-kpss-gun-c','ex-kpss-gun-w') };
    rawData = { raw_c_kpss_tur:rc('ex-kpss-tur-c'), raw_w_kpss_tur:rc('ex-kpss-tur-w'), raw_c_kpss_mat:rc('ex-kpss-mat-c'), raw_w_kpss_mat:rc('ex-kpss-mat-w'), raw_c_kpss_tar:rc('ex-kpss-tar-c'), raw_w_kpss_tar:rc('ex-kpss-tar-w'), raw_c_kpss_cog:rc('ex-kpss-cog-c'), raw_w_kpss_cog:rc('ex-kpss-cog-w'), raw_c_kpss_vat:rc('ex-kpss-vat-c'), raw_w_kpss_vat:rc('ex-kpss-vat-w'), raw_c_kpss_gun:rc('ex-kpss-gun-c'), raw_w_kpss_gun:rc('ex-kpss-gun-w') };
    duration = parseInt(document.getElementById('ex-kpss-sure')?.value) || 0;
  }
  const total = Object.values(nets).reduce((a,v) => a+v, 0);

  if (editingExamId) {
    const idx = examLog.findIndex(e => e.id === editingExamId);
    if (idx !== -1) examLog[idx] = { ...examLog[idx], date, name, note, nets, total, duration, ...rawData };
    editingExamId = null;
    const mt = document.querySelector('#modal-exam .mt');
    if (mt) mt.textContent = 'Deneme Ekle';
  } else {
    examLog.push({ id: newId(), date, name, note, type: examType, nets, total, duration, ...rawData });
    if (typeof addXP === 'function') addXP(30);
    if (typeof checkNewAchievements === 'function') checkNewAchievements();
  }
  saveData(); closeMod('modal-exam'); renderExam();
}

function delExam(id) { examLog = examLog.filter(e => e.id !== id); saveData(); renderExam(); }

function switchExamTab(type) {
  ['TYT','AYT','KPSS'].forEach(t => {
    document.getElementById(`exam-section-${t}`)?.style && (document.getElementById(`exam-section-${t}`).style.display = t===type?'block':'none');
    document.getElementById(`exam-tab-${t.toLowerCase()}`)?.classList.toggle('act', t===type);
  });
}

// ===== DENEME KARŞILAŞTIRMA =====
function openExamCompare(type) {
  const exams = [...examLog].filter(e => e.type === type).sort((a,b) => a.date.localeCompare(b.date));
  if (exams.length < 2) return;
  const a = exams[exams.length - 2]; // önceki
  const b = exams[exams.length - 1]; // son
  showExamCompareModal(a, b, type);
}

function showExamCompareModal(ex1, ex2, type) {
  const isDark = document.body.classList.contains('dark-mode');
  const keyLabels = {
    tur:'Türkçe', mat:'Matematik', fen:'Fen', sos:'Sosyal',
    fiz:'Fizik', kim:'Kimya', bio:'Biyoloji', tar:'Tarih',
    cog:'Coğrafya', ede:'Edebiyat', fel:'Felsefe',
    vat:'Vatandaşlık', gun:'Güncel Bilgiler'
  };

  const keys = Object.keys(ex2.nets);
  let bestKey='', worstKey='', bestDiff=-Infinity, worstDiff=Infinity;
  const rows = keys.map(k => {
    const v1 = ex1.nets[k] || 0, v2 = ex2.nets[k] || 0;
    const diff = parseFloat((v2 - v1).toFixed(2));
    if (diff > bestDiff)  { bestDiff  = diff; bestKey  = k; }
    if (diff < worstDiff) { worstDiff = diff; worstKey = k; }
    const col   = diff > 0 ? '#10B981' : diff < 0 ? '#EF4444' : (isDark?'#94A3B8':'#64748B');
    const arrow = diff > 0 ? '↑' : diff < 0 ? '↓' : '→';
    const diffStr = diff > 0 ? `+${diff}` : `${diff}`;
    return `<tr>
      <td style="padding:7px 4px;font-size:12px;font-weight:600;color:var(--color-text-primary);">${keyLabels[k]||k}</td>
      <td style="padding:7px 4px;text-align:center;font-size:12px;color:var(--color-text-secondary);">${v1}</td>
      <td style="padding:7px 4px;text-align:center;font-size:12px;color:var(--color-text-secondary);">${v2}</td>
      <td style="padding:7px 4px;text-align:center;font-size:13px;font-weight:700;color:${col};">${arrow} ${diffStr}</td>
    </tr>`;
  }).join('');

  const totalDiff = parseFloat((ex2.total - ex1.total).toFixed(2));
  const totalCol  = totalDiff > 0 ? '#10B981' : totalDiff < 0 ? '#EF4444' : (isDark?'#94A3B8':'#64748B');

  const modal = document.getElementById('modal-exam-compare');
  modal.innerHTML = `<div class="modal" style="max-height:90vh;overflow-y:auto;">
    <div class="mhandle"></div>
    <div class="mt">Deneme Karşılaştırması</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:1rem;">
      <div style="background:var(--color-background-secondary);border:1px solid var(--color-border-tertiary);border-radius:var(--border-radius-md);padding:.6rem .8rem;">
        <div style="font-size:10px;font-weight:700;color:var(--color-text-tertiary);text-transform:uppercase;margin-bottom:3px;">Önceki</div>
        <div style="font-size:12px;font-weight:600;color:var(--color-text-primary);">${sanitize(ex1.name)||type+' Denemesi'}</div>
        <div style="font-size:11px;color:var(--color-text-secondary);">${fmtDate(ex1.date)}</div>
        <div style="font-size:16px;font-weight:800;color:var(--color-accent-primary);margin-top:3px;">${ex1.total.toFixed(2)}</div>
      </div>
      <div style="background:var(--color-background-secondary);border:1px solid var(--color-accent-primary);border-radius:var(--border-radius-md);padding:.6rem .8rem;">
        <div style="font-size:10px;font-weight:700;color:var(--color-accent-primary);text-transform:uppercase;margin-bottom:3px;">Son</div>
        <div style="font-size:12px;font-weight:600;color:var(--color-text-primary);">${sanitize(ex2.name)||type+' Denemesi'}</div>
        <div style="font-size:11px;color:var(--color-text-secondary);">${fmtDate(ex2.date)}</div>
        <div style="font-size:16px;font-weight:800;color:var(--color-accent-primary);margin-top:3px;">${ex2.total.toFixed(2)} <span style="font-size:13px;color:${totalCol};font-weight:700;">(${totalDiff>0?'+':''}${totalDiff})</span></div>
      </div>
    </div>
    ${bestKey ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:1rem;">
      <div style="background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);border-radius:var(--border-radius-md);padding:.55rem .75rem;">
        <div style="font-size:9px;font-weight:700;color:#10B981;text-transform:uppercase;margin-bottom:2px;">⬆ En Çok Gelişen</div>
        <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${keyLabels[bestKey]||bestKey}</div>
        <div style="font-size:12px;font-weight:700;color:#10B981;">+${bestDiff}</div>
      </div>
      <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.2);border-radius:var(--border-radius-md);padding:.55rem .75rem;">
        <div style="font-size:9px;font-weight:700;color:#EF4444;text-transform:uppercase;margin-bottom:2px;">⬇ En Çok Gerileyen</div>
        <div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${keyLabels[worstKey]||worstKey}</div>
        <div style="font-size:12px;font-weight:700;color:#EF4444;">${worstDiff}</div>
      </div>
    </div>` : ''}
    <table style="width:100%;border-collapse:collapse;">
      <thead><tr style="border-bottom:2px solid var(--color-border-tertiary);">
        <th style="padding:6px 4px;text-align:left;font-size:11px;font-weight:700;color:var(--color-text-tertiary);">DERS</th>
        <th style="padding:6px 4px;text-align:center;font-size:11px;font-weight:700;color:var(--color-text-tertiary);">ÖNCEKİ</th>
        <th style="padding:6px 4px;text-align:center;font-size:11px;font-weight:700;color:var(--color-text-tertiary);">SON</th>
        <th style="padding:6px 4px;text-align:center;font-size:11px;font-weight:700;color:var(--color-text-tertiary);">FARK</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="macts" style="margin-top:1rem;">
      <button class="btn-p" style="flex:1" onclick="closeMod('modal-exam-compare')">Kapat</button>
    </div>
  </div>`;
  modal.classList.add('open');
}

function renderExam() {
  const byType = t => [...examLog].filter(e => e.type===t).sort((a,b) => a.date.localeCompare(b.date));
  const tytExams  = byType('TYT');
  const aytExams  = byType('AYT');
  const kpssExams = byType('KPSS');
  const isDark    = document.body.classList.contains('dark-mode');
  const tCol      = isDark ? '#94A3B8' : '#475569';
  const gridCol   = isDark ? '#334155' : '#E2E8F0';

  // Sınav tipine göre tab'ları filtrele
  const isKPSS = APP_EXAM_TYPE === 'KPSS';
  const isYKS  = APP_EXAM_TYPE === 'YKS';

  let html = `<div class="tab-row" style="margin-bottom:1rem;">`;
  if (!isKPSS) {
    html += `<button class="tr-tab act" id="exam-tab-tyt"  onclick="switchExamTab('TYT')">📋 TYT (${tytExams.length})</button>`;
    html += `<button class="tr-tab"     id="exam-tab-ayt"  onclick="switchExamTab('AYT')">📚 AYT (${aytExams.length})</button>`;
  }
  if (!isYKS) {
    html += `<button class="tr-tab ${isKPSS?'act':''}" id="exam-tab-kpss" onclick="switchExamTab('KPSS')">📝 KPSS (${kpssExams.length})</button>`;
  }
  html += `</div>`;

  // --- TYT (sadece YKS'de göster) ---
  if (!isKPSS) {
    html += `<div id="exam-section-TYT">`;
    if (tytExams.length >= 2) {
      html += `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.3rem;"><div class="slbl" style="margin:0;">Net Gelişim</div><button onclick="openExamCompare('TYT')" style="background:none;border:1px solid var(--color-accent-primary);border-radius:8px;cursor:pointer;font-size:11px;font-weight:700;color:var(--color-accent-primary);font-family:var(--font-sans);padding:4px 10px;"><i class="ti ti-arrows-diff"></i> Karşılaştır</button></div>`;
      html += `<div class="chart-wrap" style="height:160px;"><canvas id="c-exam-tyt"></canvas></div>`;
      html += `<div class="slbl">Net Geçmişi</div><div class="card" style="margin-bottom:1rem;padding:.6rem .8rem;">`;
      [...tytExams].reverse().forEach((ex, i, arr) => {
        const prev = arr[i+1];
        const diff = prev ? ex.total - prev.total : null;
        const arrow = diff===null ? '' : diff>0 ? `<span class="net-arrow net-up">↑${diff.toFixed(2)}</span>` : diff<0 ? `<span class="net-arrow net-dn">↓${Math.abs(diff).toFixed(2)}</span>` : `<span class="net-arrow net-same">→</span>`;
        html += `<div class="net-history-row">
          <div style="flex:1"><div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">${sanitize(ex.name)||('TYT #'+(tytExams.length-i))}</div><div style="font-size:10px;color:var(--color-text-tertiary);">${fmtDate(ex.date)}</div></div>
          <div style="font-size:13px;font-weight:700;color:var(--color-accent-primary);">${ex.total.toFixed(2)}</div>
          <div style="width:50px;text-align:right;">${arrow}</div>
          <button onclick="delExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);padding:0 0 0 6px;"><i class="ti ti-x"></i></button>
        </div>`;
      });
      html += `</div>`;
    }
    if (!tytExams.length) {
      html += `<div style="text-align:center;padding:2rem 0;color:var(--color-text-tertiary);font-size:13px;"><i class="ti ti-clipboard-off" style="font-size:28px;display:block;margin-bottom:8px;"></i>Henüz TYT denemesi yok.</div>`;
    } else {
      [...tytExams].reverse().forEach(ex => {
        html += `<div class="exam-card">
          <div class="exam-card-head">
            <div><div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${sanitize(ex.name)||'TYT Denemesi'}</div><div style="font-size:11px;color:var(--color-text-secondary);margin-top:2px;">${fmtDate(ex.date)}</div></div>
            <div style="display:flex;align-items:center;gap:8px;"><span class="exam-badge eb-tyt">TYT</span><span style="font-size:18px;font-weight:800;color:var(--color-accent-primary);">${ex.total.toFixed(2)}</span>
            <button onclick="editExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-accent-primary);font-size:15px;" title="Düzenle"><i class="ti ti-pencil"></i></button>
            <button onclick="delExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);font-size:16px;"><i class="ti ti-trash"></i></button></div>
          </div>
          <div style="font-size:11px;color:var(--color-text-secondary);">Türkçe:${ex.nets.tur} · Mat:${ex.nets.mat} · Fen:${ex.nets.fen} · Sos:${ex.nets.sos}</div>
          ${ex.note?`<div style="font-size:11px;font-style:italic;color:var(--color-text-tertiary);margin-top:4px;">"${sanitize(ex.note)}"</div>`:''}
        </div>`;
      });
    }
    html += `</div>`;

    // --- AYT ---
    html += `<div id="exam-section-AYT" style="display:none;">`;
    if (aytExams.length >= 2) {
      html += `<div class="slbl">Net Gelişim</div><div class="chart-wrap" style="height:160px;"><canvas id="c-exam-ayt"></canvas></div>`;
    }
    if (!aytExams.length) {
      html += `<div style="text-align:center;padding:2rem 0;color:var(--color-text-tertiary);font-size:13px;"><i class="ti ti-clipboard-off" style="font-size:28px;display:block;margin-bottom:8px;"></i>Henüz AYT denemesi yok.</div>`;
    } else {
      [...aytExams].reverse().forEach(ex => {
        const n = ex.nets;
        html += `<div class="exam-card">
          <div class="exam-card-head">
            <div><div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${sanitize(ex.name)||'AYT Denemesi'}</div><div style="font-size:11px;color:var(--color-text-secondary);margin-top:2px;">${fmtDate(ex.date)}</div></div>
            <div style="display:flex;align-items:center;gap:8px;"><span class="exam-badge eb-ayt">AYT</span><span style="font-size:18px;font-weight:800;color:#8B5CF6;">${ex.total.toFixed(2)}</span>
            <button onclick="editExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-accent-primary);font-size:15px;" title="Düzenle"><i class="ti ti-pencil"></i></button>
            <button onclick="delExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);font-size:16px;"><i class="ti ti-trash"></i></button></div>
          </div>
          <div style="font-size:11px;color:var(--color-text-secondary);">Mat:${n.mat} · Fiz:${n.fiz} · Kim:${n.kim} · Bio:${n.bio}</div>
          ${ex.note?`<div style="font-size:11px;font-style:italic;color:var(--color-text-tertiary);margin-top:4px;">"${sanitize(ex.note)}"</div>`:''}
        </div>`;
      });
    }
    html += `</div>`;
  }

  // --- KPSS (sadece KPSS'de göster) ---
  if (!isYKS) {
    html += `<div id="exam-section-KPSS" style="display:${isKPSS?'block':'none'};">`;
    if (kpssExams.length >= 2) {
      html += `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.3rem;"><div class="slbl" style="margin:0;">Net Gelişim</div><button onclick="openExamCompare('KPSS')" style="background:none;border:1px solid var(--color-accent-primary);border-radius:8px;cursor:pointer;font-size:11px;font-weight:700;color:var(--color-accent-primary);font-family:var(--font-sans);padding:4px 10px;"><i class="ti ti-arrows-diff"></i> Karşılaştır</button></div>`;
      html += `<div class="chart-wrap" style="height:160px;"><canvas id="c-exam-kpss"></canvas></div>`;
      html += `<div class="slbl">Net Geçmişi</div><div class="card" style="margin-bottom:1rem;padding:.6rem .8rem;">`;
      [...kpssExams].reverse().forEach((ex, i, arr) => {
        const prev = arr[i+1];
        const diff = prev ? ex.total - prev.total : null;
        const arrow = diff===null ? '' : diff>0 ? `<span class="net-arrow net-up">↑${diff.toFixed(2)}</span>` : diff<0 ? `<span class="net-arrow net-dn">↓${Math.abs(diff).toFixed(2)}</span>` : `<span class="net-arrow net-same">→</span>`;
        html += `<div class="net-history-row">
          <div style="flex:1"><div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">${sanitize(ex.name)||('KPSS #'+(kpssExams.length-i))}</div><div style="font-size:10px;color:var(--color-text-tertiary);">${fmtDate(ex.date)}</div></div>
          <div style="font-size:13px;font-weight:700;color:#F59E0B;">${ex.total.toFixed(2)}</div>
          <div style="width:50px;text-align:right;">${arrow}</div>
          <button onclick="delExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);padding:0 0 0 6px;"><i class="ti ti-x"></i></button>
        </div>`;
      });
      html += `</div>`;
    }
    if (!kpssExams.length) {
      html += `<div style="text-align:center;padding:2rem 0;color:var(--color-text-tertiary);font-size:13px;"><i class="ti ti-clipboard-off" style="font-size:28px;display:block;margin-bottom:8px;"></i>Henüz KPSS denemesi yok.</div>`;
    } else {
      [...kpssExams].reverse().forEach(ex => {
        const n = ex.nets;
        html += `<div class="exam-card">
          <div class="exam-card-head">
            <div><div style="font-size:13px;font-weight:700;color:var(--color-text-primary);">${sanitize(ex.name)||'KPSS Denemesi'}</div><div style="font-size:11px;color:var(--color-text-secondary);margin-top:2px;">${fmtDate(ex.date)}${ex.duration?` · ⏱ ${ex.duration} dk`:''}</div></div>
            <div style="display:flex;align-items:center;gap:8px;"><span class="exam-badge eb-kpss">KPSS</span><span style="font-size:18px;font-weight:800;color:#F59E0B;">${ex.total.toFixed(2)}</span>
            <button onclick="editExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-accent-primary);font-size:15px;" title="Düzenle"><i class="ti ti-pencil"></i></button>
            <button onclick="delExam(${ex.id})" style="background:none;border:none;cursor:pointer;color:var(--color-text-tertiary);font-size:16px;"><i class="ti ti-trash"></i></button></div>
          </div>
          <div style="font-size:11px;color:var(--color-text-secondary);">Türkçe:${n.tur||0} · Mat:${n.mat||0} · Tarih:${n.tar||0} · Coğ:${n.cog||0} · Vat:${n.vat||0} · Güncel:${n.gun||0}</div>
          ${ex.note?`<div style="font-size:11px;font-style:italic;color:var(--color-text-tertiary);margin-top:4px;">"${sanitize(ex.note)}"</div>`:''}
        </div>`;
      });
    }
    html += `</div>`;
  }

  html += `<div style="height:1rem;"></div>`;
  document.getElementById('study-deneme-content').innerHTML = html;

  // Grafik — TYT
  destroyChart('c-exam-tyt');
  if (!isKPSS && tytExams.length >= 2) {
    const ctx = document.getElementById('c-exam-tyt');
    if (ctx) {
      chartInst['c-exam-tyt'] = new Chart(ctx, {
        type: 'line',
        data: {
          labels: tytExams.map((e,i) => e.name || '#'+(i+1)),
          datasets: [
            { label:'Toplam', data:tytExams.map(e=>e.total), borderColor:'#6366F1', backgroundColor:'rgba(99,102,241,0.1)', tension:.3, pointRadius:5, fill:true },
            { label:'Türkçe', data:tytExams.map(e=>e.nets.tur), borderColor:'#F43F5E', borderDash:[4,4], tension:.3, pointRadius:3, fill:false },
            { label:'Mat',    data:tytExams.map(e=>e.nets.mat), borderColor:'#10B981', borderDash:[4,4], tension:.3, pointRadius:3, fill:false },
          ]
        },
        options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:true, labels:{ color:tCol, font:{size:10}, boxWidth:12 }} }, scales:{ x:{ grid:{display:false}, ticks:{color:tCol, font:{size:9}, maxRotation:20} }, y:{ grid:{color:gridCol}, ticks:{color:tCol, font:{size:10}} } } }
      });
    }
  }

  // Grafik — AYT
  destroyChart('c-exam-ayt');
  if (!isKPSS && aytExams.length >= 2) {
    const ctx2 = document.getElementById('c-exam-ayt');
    if (ctx2) {
      chartInst['c-exam-ayt'] = new Chart(ctx2, {
        type: 'line',
        data: {
          labels: aytExams.map((e,i) => e.name || '#'+(i+1)),
          datasets: [
            { label:'Toplam', data:aytExams.map(e=>e.total), borderColor:'#8B5CF6', backgroundColor:'rgba(139,92,246,0.1)', tension:.3, pointRadius:5, fill:true },
            { label:'Mat',    data:aytExams.map(e=>e.nets.mat), borderColor:'#6366F1', borderDash:[4,4], tension:.3, pointRadius:3, fill:false },
            { label:'Fen',    data:aytExams.map(e=>(e.nets.fiz||0)+(e.nets.kim||0)+(e.nets.bio||0)), borderColor:'#10B981', borderDash:[4,4], tension:.3, pointRadius:3, fill:false },
          ]
        },
        options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:true, labels:{ color:tCol, font:{size:10}, boxWidth:12 }} }, scales:{ x:{ grid:{display:false}, ticks:{color:tCol, font:{size:9}} }, y:{ grid:{color:gridCol}, ticks:{color:tCol, font:{size:10}} } } }
      });
    }
  }

  // Grafik — KPSS
  destroyChart('c-exam-kpss');
  if (!isYKS && kpssExams.length >= 2) {
    const ctxK = document.getElementById('c-exam-kpss');
    if (ctxK) {
      chartInst['c-exam-kpss'] = new Chart(ctxK, {
        type: 'line',
        data: {
          labels: kpssExams.map((e,i) => e.name || '#'+(i+1)),
          datasets: [
            { label:'Toplam', data:kpssExams.map(e=>e.total), borderColor:'#F59E0B', backgroundColor:'rgba(245,158,11,0.1)', tension:.3, pointRadius:5, fill:true },
            { label:'Türkçe', data:kpssExams.map(e=>e.nets.tur||0), borderColor:'#F43F5E', borderDash:[4,4], tension:.3, pointRadius:3, fill:false },
            { label:'Mat',    data:kpssExams.map(e=>e.nets.mat||0), borderColor:'#6366F1', borderDash:[4,4], tension:.3, pointRadius:3, fill:false },
          ]
        },
        options: { responsive:true, maintainAspectRatio:false, plugins:{ legend:{ display:true, labels:{ color:tCol, font:{size:10}, boxWidth:12 }} }, scales:{ x:{ grid:{display:false}, ticks:{color:tCol, font:{size:9}} }, y:{ grid:{color:gridCol}, ticks:{color:tCol, font:{size:10}} } } }
      });
    }
  }
}

