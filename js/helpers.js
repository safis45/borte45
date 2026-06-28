// ============================================================
// helpers.js  —  Saf yardımcı fonksiyonlar (state bağımsız)
// ============================================================

const MONTHS   = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const MONTHS_S = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
const DAYS_W   = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
const DAYSFULL = ['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const DAY_NAMES = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];

// Ders renkleri
const SC = {
  Matematik:'#6366F1', Türkçe:'#F43F5E',    Fizik:'#8B5CF6',
  Kimya:'#10B981',     Biyoloji:'#84CC16',   Tarih:'#F59E0B',
  Coğrafya:'#06B6D4',  İngilizce:'#EC4899',
  Vatandaşlık:'#EF4444', 'Güncel Bilgiler':'#F97316'
};
const SB = {
  Matematik:'#E0E7FF', Türkçe:'#FFE4E6',    Fizik:'#EDE9FE',
  Kimya:'#D1FAE5',     Biyoloji:'#ECFCCB',   Tarih:'#FEF3C7',
  Coğrafya:'#CFFAFE',  İngilizce:'#FCE7F3',
  Vatandaşlık:'#FEE2E2', 'Güncel Bilgiler':'#FFEDD5'
};
const ST = {
  Matematik:'#3730A3', Türkçe:'#9F1239',    Fizik:'#5B21B6',
  Kimya:'#065F46',     Biyoloji:'#3F6212',   Tarih:'#92400E',
  Coğrafya:'#164E63',  İngilizce:'#831843',
  Vatandaşlık:'#991B1B', 'Güncel Bilgiler':'#9A3412'
};

// Tüm ders listesi — config.js'deki getSubjects() tercih edilir
// Bu sabit geriye dönük uyumluluk için tutulur
const ALL_SUBJECTS = ['Matematik','Türkçe','Tarih','Coğrafya','Fizik','Kimya','Biyoloji','İngilizce','Vatandaşlık','Güncel Bilgiler'];

function pad(n)         { return String(n).padStart(2, '0'); }
function todayStr()     { return new Date().toISOString().split('T')[0]; }
function tomorrowStr()  { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().split('T')[0]; }
function nowTime()      { return new Date().toTimeString().slice(0, 5); }
function fmtDate(s)     { const p = s.split('-'); return `${parseInt(p[2])} ${MONTHS_S[parseInt(p[1]) - 1]}`; }
function addDays(s, n)  { const d = new Date(s); d.setDate(d.getDate() + n); return d.toISOString().split('T')[0]; }

function dateObj(t)     { return new Date(t.date + 'T' + t.time); }
function isOverdue(t)   { return !t.done && new Date() > dateObj(t); }
function minsSince(t)   { return Math.floor((new Date() - dateObj(t)) / 60000); }
function minsUntil(t)   { return Math.floor((dateObj(t) - new Date()) / 60000); }

function fmtDelayText(mins) {
  if (mins < 60) return `${mins} dk gecikti`;
  if (mins < 1440) {
    const h = Math.floor(mins / 60), m = mins % 60;
    return m > 0 ? `${h} saat ${m} dk gecikti` : `${h} saat gecikti`;
  }
  const d = Math.floor(mins / 1440), rem = mins % 1440, h = Math.floor(rem / 60);
  return h > 0 ? `${d} gün ${h} saat gecikti` : `${d} gün gecikti`;
}

function fmtTimeUntil(mins) {
  if (mins <= 0)    return 'Şimdi';
  if (mins < 60)    return `${mins} dk sonra`;
  const h = Math.floor(mins / 60), m = mins % 60;
  return m > 0 ? `${h} saat ${m} dk sonra` : `${h} saat sonra`;
}

function getMonday(d) {
  const dt  = new Date(d);
  const day = dt.getDay();
  const diff = dt.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(dt.setDate(diff)).toISOString().split('T')[0];
}

function getWeekDates(off = 0) {
  const mon  = getMonday(todayStr());
  const base = addDays(mon, off * 7);
  return Array.from({ length: 7 }, (_, i) => addDays(base, i));
}

function sanitize(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function fmtSchDuration(mins) {
  if (!mins) return '';
  if (mins % 60 === 0) return (mins / 60) + ' saat çalışma';
  if (mins < 60) return mins + ' dk çalışma';
  const h = Math.floor(mins / 60), m = mins % 60;
  return `${h} saat ${m} dk çalışma`;
}
