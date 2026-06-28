// ============================================================
// pages/calendar.js
// ============================================================

function renderCal() {
  ensureRecurringInstances();
  const now = new Date();
  if (calYear === undefined) { calYear = now.getFullYear(); calMonth = now.getMonth(); }
  document.getElementById('cal-month-lbl').textContent = `${MONTHS[calMonth]} ${calYear}`;
  document.getElementById('cal-dow').innerHTML = DAYS_W.map(d => `<div class="cal-dow-c">${d}</div>`).join('');

  const first   = new Date(calYear, calMonth, 1);
  let startDow  = first.getDay(); startDow = startDow === 0 ? 6 : startDow - 1;
  const dim     = new Date(calYear, calMonth + 1, 0).getDate();
  const prevDays = new Date(calYear, calMonth, 0).getDate();
  const today   = todayStr();
  let cells = [];

  for (let i = 0; i < startDow; i++) {
    const day = prevDays - startDow + 1 + i;
    const m = calMonth === 0 ? 12 : calMonth;
    const y = calMonth === 0 ? calYear - 1 : calYear;
    cells.push({ ds: `${y}-${pad(m)}-${pad(day)}`, num: day, other: true });
  }
  for (let d = 1; d <= dim; d++) cells.push({ ds: `${calYear}-${pad(calMonth+1)}-${pad(d)}`, num: d, other: false });
  const rem = 42 - cells.length;
  for (let i = 1; i <= rem; i++) {
    const m = calMonth === 11 ? 1 : calMonth + 2;
    const y = calMonth === 11 ? calYear + 1 : calYear;
    cells.push({ ds: `${y}-${pad(m)}-${pad(i)}`, num: i, other: true });
  }

  let wh = '';
  for (let w = 0; w < 6; w++) {
    wh += `<div class="cal-week">`;
    for (let d = 0; d < 7; d++) {
      const c       = cells[w * 7 + d];
      const isTod   = c.ds === today;
      const isSel   = c.ds === selDate;
      const perfCls = !c.other ? getDayPerfClass(c.ds) : '';
      let cls = 'cal-cell';
      if (c.other) cls += ' other';
      if (isSel)   cls += ' sel';
      else if (isTod) cls += ' today';
      if (perfCls && !isSel) cls += ' ' + perfCls;

      const dt = tasks.filter(t => t.date === c.ds).sort((a, b) => a.time.localeCompare(b.time));
      let prev = '';
      dt.slice(0, 2).forEach(t => {
        const pc = t.done ? 'p-green' : isOverdue(t) ? 'p-red' : 'p-blue';
        prev += `<div class="cal-pill ${pc}">${t.time.slice(0,5)} ${sanitize(t.name)}</div>`;
      });
      if (dt.length > 2) prev += `<div class="cal-pill p-more">+${dt.length - 2}</div>`;
      wh += `<div class="${cls}" onclick="selectDay('${c.ds}')"><div class="cal-num">${c.num}</div><div class="cal-preview">${prev}</div></div>`;
    }
    wh += `</div>`;
  }
  document.getElementById('cal-weeks').innerHTML = wh;
  document.getElementById('cal-legend').innerHTML = `
    <div style="display:flex;gap:10px;padding:.4rem .8rem .6rem;flex-wrap:wrap;">
      <span style="display:flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:var(--color-text-secondary);"><span style="width:12px;height:12px;border-radius:50%;background:#D1FAE5;border:1px solid #10B981;display:inline-block;"></span>Yüksek (≥2sa)</span>
      <span style="display:flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:var(--color-text-secondary);"><span style="width:12px;height:12px;border-radius:50%;background:#FEF3C7;border:1px solid #F59E0B;display:inline-block;"></span>Orta (45dk+)</span>
      <span style="display:flex;align-items:center;gap:4px;font-size:10px;font-weight:600;color:var(--color-text-secondary);"><span style="width:12px;height:12px;border-radius:50%;background:#FEE2E2;border:1px solid #EF4444;display:inline-block;"></span>Düşük (&lt;45dk)</span>
    </div>`;
  renderSelDay();
}

function selectDay(ds) { selDate = ds; renderCal(); }
function chgMonth(dir) {
  calMonth += dir;
  if (calMonth > 11) { calMonth = 0; calYear++; }
  if (calMonth < 0)  { calMonth = 11; calYear--; }
  renderCal();
}
function renderSelDay() {
  const p   = selDate.split('-');
  const lbl = selDate === todayStr() ? 'Bugün' : selDate === tomorrowStr() ? 'Yarın' : `${parseInt(p[2])} ${MONTHS[parseInt(p[1]) - 1]}`;
  document.getElementById('sdp-lbl').textContent = lbl;
  const dt = tasks.filter(t => t.date === selDate).sort((a, b) => a.time.localeCompare(b.time));
  if (!dt.length) {
    document.getElementById('sdp-tasks').innerHTML = `<div style="text-align:center;padding:1.5rem 0;color:var(--color-text-tertiary);font-size:13px"><i class="ti ti-calendar-off" style="font-size:24px;display:block;margin-bottom:6px"></i>Bu gün için görev yok</div>`;
    return;
  }
  document.getElementById('sdp-tasks').innerHTML = dt.map(t => taskCardAdvancedHtml(t)).join('');
}
function getDayPerfClass(dateStr) {
  const logs      = studyLog.filter(l => l.date === dateStr);
  if (!logs.length) return '';
  const totalMins = logs.reduce((a, l) => a + l.mins, 0);
  if (totalMins >= 120) return 'perf-high';
  if (totalMins >= 45)  return 'perf-mid';
  return 'perf-low';
}
