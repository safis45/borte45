// ============================================================
// pages/search.js  —  Global arama
// ============================================================

let _searchTimeout = null;

function renderSearch() {
  const container = document.getElementById('search-content');
  if (!container) return;
  container.innerHTML = `<div class="search-results" id="search-results">
    <div class="search-empty"><i class="ti ti-search" style="font-size:32px;display:block;margin-bottom:8px;"></i>Aramak istediğini yaz...</div>
  </div>`;
}

function onSearchInput(val) {
  clearTimeout(_searchTimeout);
  _searchTimeout = setTimeout(() => runSearch(val.trim()), 220);
}

function runSearch(q) {
  const res = document.getElementById('search-results');
  if (!res) return;
  if (!q || q.length < 2) {
    res.innerHTML = `<div class="search-empty"><i class="ti ti-search" style="font-size:32px;display:block;margin-bottom:8px;"></i>Aramak istediğini yaz...</div>`;
    return;
  }

  const ql = q.toLowerCase();
  function hl(text) {
    if (!text) return '';
    return sanitize(text).replace(new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')})`, 'gi'),
      '<span class="search-highlight">$1</span>');
  }

  // Çalışma kayıtları
  const logRes = studyLog.filter(l =>
    (l.subj  && l.subj.toLowerCase().includes(ql)) ||
    (l.topic && l.topic.toLowerCase().includes(ql)) ||
    (l.note  && l.note.toLowerCase().includes(ql))
  ).slice(0, 5);

  // Görevler
  const taskRes = tasks.filter(t =>
    t.name && t.name.toLowerCase().includes(ql)
  ).slice(0, 5);

  // Denemeler
  const examRes = examLog.filter(e =>
    (e.name && e.name.toLowerCase().includes(ql)) ||
    (e.note && e.note.toLowerCase().includes(ql))
  ).slice(0, 5);

  let html = '';
  const total = logRes.length + taskRes.length + examRes.length;

  if (!total) {
    html = `<div class="search-empty"><i class="ti ti-mood-empty" style="font-size:32px;display:block;margin-bottom:8px;"></i>"${sanitize(q)}" için sonuç bulunamadı.</div>`;
    res.innerHTML = html;
    return;
  }

  if (logRes.length) {
    html += `<div class="search-result-group">
      <div class="search-result-group-lbl"><i class="ti ti-books"></i> Çalışma Kayıtları (${logRes.length})</div>`;
    logRes.forEach(l => {
      const net = l.correct || l.wrong ? ` · Net:${(l.correct||0)-(l.wrong||0)/4}` : '';
      html += `<div class="search-result-item" onclick="switchS('study',document.querySelector('.nb[aria-label=Dersler]'));setTimeout(()=>switchStudyTab('giris'),50);">
        <div class="search-result-title">${hl(l.subj)}${l.topic ? ' / ' + hl(l.topic) : ''}</div>
        <div class="search-result-meta">${fmtDate(l.date)} · ${l.q||0} soru · ${l.mins||0}dk${net}</div>
      </div>`;
    });
    html += `</div>`;
  }

  if (taskRes.length) {
    html += `<div class="search-result-group">
      <div class="search-result-group-lbl"><i class="ti ti-checkbox"></i> Görevler (${taskRes.length})</div>`;
    taskRes.forEach(t => {
      html += `<div class="search-result-item" onclick="switchS('home',document.querySelector('.nb[aria-label=Bugün]'));">
        <div class="search-result-title">${hl(t.name)}</div>
        <div class="search-result-meta">${fmtDate(t.date)} · ${t.time} ${t.done ? '· ✅ Tamamlandı' : ''}</div>
      </div>`;
    });
    html += `</div>`;
  }

  if (examRes.length) {
    html += `<div class="search-result-group">
      <div class="search-result-group-lbl"><i class="ti ti-file-check"></i> Denemeler (${examRes.length})</div>`;
    examRes.forEach(e => {
      html += `<div class="search-result-item" onclick="switchS('study',document.querySelector('.nb[aria-label=Dersler]'));setTimeout(()=>switchStudyTab('deneme'),50);">
        <div class="search-result-title">${hl(e.name||'Deneme')}</div>
        <div class="search-result-meta">${e.type} · ${fmtDate(e.date)} · ${e.total.toFixed(2)} net</div>
      </div>`;
    });
    html += `</div>`;
  }

  res.innerHTML = html;
}
