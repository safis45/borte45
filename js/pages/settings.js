// ============================================================
// pages/settings.js  —  Yedekleme, PDF rapor, ayarlar
// ============================================================

function renderBackup() {
  const totalTasks = tasks.length;
  const totalLogs  = studyLog.length;
  const totalExams = examLog.length;

  let html = '';

  // Durum kartı
  html += `<div class="card" style="margin-bottom:1rem;background:linear-gradient(135deg,var(--color-accent-primary),#8B5CF6);">
    <div style="font-size:13px;font-weight:700;color:#fff;margin-bottom:8px;"><i class="ti ti-database"></i> Veri Durumu</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">
      <div><div style="font-size:18px;font-weight:800;color:#fff;">${totalTasks}</div><div style="font-size:10px;color:rgba(255,255,255,.8);">GÖREV</div></div>
      <div><div style="font-size:18px;font-weight:800;color:#fff;">${totalLogs}</div><div style="font-size:10px;color:rgba(255,255,255,.8);">ÇALIŞMA</div></div>
      <div><div style="font-size:18px;font-weight:800;color:#fff;">${totalExams}</div><div style="font-size:10px;color:rgba(255,255,255,.8);">DENEME</div></div>
    </div>
    <div style="font-size:10px;color:rgba(255,255,255,.7);margin-top:8px;"><i class="ti ti-shield-check"></i> LocalStorage + IndexedDB çift yedek aktif</div>
  </div>`;

  // PDF
  html += `<div class="slbl">Rapor</div>
  <div class="card" style="margin-bottom:1rem;">
    <div class="backup-row">
      <div class="backup-info">
        <div class="backup-title"><i class="ti ti-file-type-pdf" style="color:#EF4444;"></i> Haftalık PDF Raporu</div>
        <div class="backup-sub">Bu haftanın özeti PDF olarak indirilir</div>
      </div>
      <button class="btn-p" style="width:auto;padding:8px 14px;" onclick="exportWeeklyPDF()"><i class="ti ti-download"></i> İndir</button>
    </div>
  </div>`;

  // Yedekleme
  html += `<div class="slbl">Veri Yedekleme</div>
  <div class="card" style="margin-bottom:1rem;">
    <div class="backup-row">
      <div class="backup-info">
        <div class="backup-title"><i class="ti ti-file-export" style="color:#6366F1;"></i> Dışa Aktar</div>
        <div class="backup-sub">Tüm veriler JSON dosyası olarak indirilir</div>
      </div>
      <button class="btn-p" style="width:auto;padding:8px 14px;" onclick="exportData()"><i class="ti ti-download"></i></button>
    </div>
    <div class="backup-row">
      <div class="backup-info">
        <div class="backup-title"><i class="ti ti-file-import" style="color:#10B981;"></i> İçe Aktar / Geri Yükle</div>
        <div class="backup-sub">JSON yedek dosyasından yükle</div>
      </div>
      <label class="btn-s" style="cursor:pointer;padding:8px 14px;display:flex;align-items:center;gap:4px;">
        <i class="ti ti-upload"></i>
        <input type="file" accept=".json" onchange="importData(event)" style="display:none;">
      </label>
    </div>
    <div class="backup-row">
      <div class="backup-info">
        <div class="backup-title" style="color:#EF4444;"><i class="ti ti-trash"></i> Tüm Verileri Sil</div>
        <div class="backup-sub">Dikkat: geri alınamaz!</div>
      </div>
      <button class="btn-s" style="padding:8px 14px;color:#EF4444;border-color:#FECACA;" onclick="clearAllData()"><i class="ti ti-alert-triangle"></i></button>
    </div>
  </div>`;

  // Hakkında
  html += `<div class="slbl">Hakkında</div>
  <div class="card" style="margin-bottom:1rem;">
    <div style="font-size:12px;font-weight:500;color:var(--color-text-secondary);line-height:1.8;">
      <div><i class="ti ti-info-circle" style="color:var(--color-accent-primary);"></i> Veriler sadece cihazınızda saklanır.</div>
      <div><i class="ti ti-shield-check" style="color:#10B981;"></i> LocalStorage + IndexedDB çift katman.</div>
      <div><i class="ti ti-cloud-off" style="color:var(--color-text-tertiary);"></i> İnternet bağlantısı gerekmez.</div>
    </div>
    <div class="exam-type-change-row">
      <div>
        <div style="font-size:13px;font-weight:600;color:var(--color-text-primary);">Aktif Sınav</div>
        <div style="font-size:11px;color:var(--color-text-secondary);margin-top:2px;">Sınavı değiştirince ders listeleri güncellenir</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="exam-type-badge ${APP_EXAM_TYPE === 'KPSS' ? 'kpss' : 'yks'}">
          ${APP_EXAM_TYPE === 'KPSS' ? '🏛 KPSS' : '📚 YKS'}
        </span>
        <button class="btn-s" style="padding:6px 12px;font-size:12px;" onclick="changeExamType()">Değiştir</button>
      </div>
    </div>
  </div>
  <div style="height:1rem;"></div>`;

  document.getElementById('backup-content').innerHTML = html;
}

/* --- PDF --- */
function exportWeeklyPDF() {
  const weeks    = getWeekDates(0);
  const weekLogs = studyLog.filter(l => l.date >= weeks[0] && l.date <= weeks[6]);
  const weekQ    = weekLogs.reduce((a,l) => a+l.q,    0);
  const weekMins = weekLogs.reduce((a,l) => a+l.mins, 0);
  const streak   = getStreak();
  const subjs    = [...new Set(weekLogs.map(l => l.subj))];
  const tc       = weekLogs.reduce((a,l) => a+(l.correct||0), 0);
  const tw       = weekLogs.reduce((a,l) => a+(l.wrong||0),   0);
  const totalNet = (tc - tw/4).toFixed(2);

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation:'portrait', unit:'mm', format:'a4' });
  const W = doc.internal.pageSize.getWidth();
  let y = 15;

  doc.setFillColor(99,102,241);
  doc.rect(0, 0, W, 22, 'F');
  doc.setTextColor(255,255,255);
  doc.setFontSize(16); doc.setFont('helvetica','bold');
  doc.text('Haftalık Çalışma Raporu', 14, 14);
  doc.setFontSize(9);  doc.setFont('helvetica','normal');
  doc.text(`${fmtDate(weeks[0])} – ${fmtDate(weeks[6])}`, 14, 19);
  y = 30;

  doc.setTextColor(15,23,42);
  doc.setFontSize(11); doc.setFont('helvetica','bold');
  doc.text('Haftalık Özet', 14, y); y += 6;
  doc.setFontSize(9);  doc.setFont('helvetica','normal');
  doc.setTextColor(71,85,105);
  [
    ['Toplam Soru',         weekQ + ' soru'],
    ['Toplam Süre',         (weekMins/60).toFixed(1) + ' saat'],
    ['Doğru / Yanlış',     tc + ' / ' + tw],
    ['Genel Net',           totalNet],
    ['Günlük Seri',         streak + ' gün'],
  ].forEach(([k,v]) => {
    doc.setFont('helvetica','bold');   doc.setTextColor(15,23,42);   doc.text(k + ':', 14, y);
    doc.setFont('helvetica','normal'); doc.setTextColor(99,102,241); doc.text(v, 70, y);
    y += 5;
  });
  y += 4;

  doc.setFont('helvetica','bold'); doc.setTextColor(15,23,42); doc.setFontSize(11);
  doc.text('Derse Göre', 14, y); y += 6;
  doc.setFontSize(9);
  subjs.forEach(s => {
    const sq = weekLogs.filter(l=>l.subj===s).reduce((a,l)=>a+l.q,0);
    const sm = weekLogs.filter(l=>l.subj===s).reduce((a,l)=>a+l.mins,0);
    const sc = weekLogs.filter(l=>l.subj===s).reduce((a,l)=>a+(l.correct||0),0);
    const sw = weekLogs.filter(l=>l.subj===s).reduce((a,l)=>a+(l.wrong||0),0);
    doc.setFont('helvetica','bold');   doc.setTextColor(15,23,42); doc.text(s, 14, y);
    doc.setFont('helvetica','normal'); doc.setTextColor(71,85,105);
    doc.text(`${sq} soru · ${(sm/60).toFixed(1)}sa · Net: ${(sc-sw/4).toFixed(2)}`, 50, y);
    y += 5; if (y > 270) { doc.addPage(); y = 15; }
  });
  y += 4;

  const recentExams = [...examLog].sort((a,b) => b.date.localeCompare(a.date)).slice(0,5);
  if (recentExams.length) {
    doc.setFont('helvetica','bold'); doc.setTextColor(15,23,42); doc.setFontSize(11);
    doc.text('Son Denemeler', 14, y); y += 6;
    doc.setFontSize(9);
    recentExams.forEach(ex => {
      doc.setFont('helvetica','bold');   doc.setTextColor(15,23,42);  doc.text(`${ex.type} – ${ex.name||'Deneme'}`, 14, y);
      doc.setFont('helvetica','normal'); doc.setTextColor(99,102,241); doc.text(`${ex.total.toFixed(2)} net`, 100, y);
      doc.setTextColor(71,85,105);       doc.text(fmtDate(ex.date), 145, y);
      y += 5; if (y > 270) { doc.addPage(); y = 15; }
    });
  }

  doc.setFontSize(8); doc.setTextColor(148,163,184);
  doc.text(`Oluşturulma: ${new Date().toLocaleString('tr-TR')}`, 14, 285);
  doc.save(`haftalik-rapor-${weeks[0]}.pdf`);
}

/* --- Sınav tipi değiştir --- */
function changeExamType() {
  const newType = APP_EXAM_TYPE === 'KPSS' ? 'YKS' : 'KPSS';
  if (!confirm(`Sınavı ${newType} olarak değiştirmek istiyor musun?\nDers listeleri ve deneme sekmesi güncellenir.`)) return;
  setExamType(newType);
  updateSubjectSelects();
  renderAll();
  renderBackup();
}
