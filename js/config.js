// ============================================================
// config.js — Sınav tipi yönetimi + ders listeleri
// Tüm modüller buradan ders listesini alır
// ============================================================

// Sınav tipi: 'KPSS' veya 'YKS'
let APP_EXAM_TYPE = localStorage.getItem('app_exam_type') || null;

const SUBJECTS_KPSS = [
  'Türkçe', 'Matematik', 'Tarih', 'Coğrafya', 'Vatandaşlık', 'Güncel Bilgiler'
];

const SUBJECTS_YKS = [
  'Türkçe', 'Matematik', 'Fizik', 'Kimya', 'Biyoloji',
  'Tarih', 'Coğrafya', 'İngilizce'
];

// Seçilen sınava göre ders listesi döner
function getSubjects() {
  return APP_EXAM_TYPE === 'KPSS' ? SUBJECTS_KPSS : SUBJECTS_YKS;
}

// Sınav tipi kaydedildi mi?
function hasExamType() {
  return APP_EXAM_TYPE === 'KPSS' || APP_EXAM_TYPE === 'YKS';
}

// Sınav tipini kaydet
function setExamType(type) {
  APP_EXAM_TYPE = type;
  localStorage.setItem('app_exam_type', type);
}

// Sınav tipini sıfırla (onboarding'e geri dön)
function resetExamType() {
  APP_EXAM_TYPE = null;
  localStorage.removeItem('app_exam_type');
}

// Dinamik bildirim mesajları
const NOTIF_MESSAGES_KPSS = [
  "📚 KPSS seni bekliyor. Sen onu biraz fazla bekletttin.",
  "☕ Kahveyi içtin, molayı verdin. Şimdi ne bekliyorsun?",
  "🏆 Rakiplerin şu an çalışıyor. Sen ne yapıyorsun?",
  "🎯 'Yarın başlıyorum' diyenlerin yarını hiç gelmiyor.",
  "⏰ Her geçen saat, bir soru daha çözülmemiş demek.",
  "🌱 Küçük bir adım bile yok bugün? Hadi, sadece 10 dakika.",
  "📖 Vatandaşlık formülleri kendiliğinden ezberlenmiyor.",
  "🔥 Serini kırmak üzeresin. Bu son şans!",
  "💪 'Biraz yorgunum' dediklerinde, rakiplerin 50 soru çözdü.",
  "🎓 KPSS puanı çalışmadan artmıyor — sihir değil bu.",
  "😅 Bugün hiç giriş yok. Kitaplar tozlanıyor mu?",
  "⚡ Tarih ve Coğrafya hafıza sporudur. Tekrar yok = unutuldu.",
  "🤔 Güncel bilgileri takip etmek istiyorsun ama bakmıyorsun.",
  "🚀 Hedef: Devlet memurluğu. Yol: Şu anki çalışma planın.",
  "😤 Seni en çok rahatsız eden şey? KPSS puanın. Çalış.",
];

const NOTIF_MESSAGES_YKS = [
  "📚 YKS seni bekliyor. Sen onu biraz fazla bekletiyorsun.",
  "☕ Kahveyi içtin, molayı verdin. Şimdi ne bekliyorsun?",
  "🏆 500 bin kişi şu an çalışıyor. Sen ne yapıyorsun?",
  "🎯 'Yarın başlıyorum' diyenlerin yarını hiç gelmiyor.",
  "⏰ Her geçen saat, bir soru daha çözülmemiş demek.",
  "🧮 Fizik formülleri uyurken aklına gelmez. Kalk!",
  "📐 Matematik çalışmadan net artmaz — sihir değil bu.",
  "🔥 TYT netlerin kritik eşiğin altında. Bir bak şunlara.",
  "💪 AYT'ye hazırlanmak istiyorsun ama bugün giriş yok.",
  "🌙 Geç kaldın sanıyorsun ama başlasan yetişirsin.",
  "😅 'Biraz yorgunum' diyenler daha yorulacak, sınav günü.",
  "⚡ 5 dakikan var. Bir soru çöz. Sadece bir tane.",
  "📖 Türkçe soruları seviyor musun? Sevilmeden çözülmüyor.",
  "🚀 Hedefin güzel. Şu anki tempon ona ulaştırır mı seni?",
  "😤 İstediğin bölüm seni bekliyor. Ama sen onu bekliyorsun.",
];

function getNotifMessage() {
  const msgs = APP_EXAM_TYPE === 'KPSS' ? NOTIF_MESSAGES_KPSS : NOTIF_MESSAGES_YKS;
  return msgs[Math.floor(Math.random() * msgs.length)];
}

// Ders seçimi güncelleyen UI fonksiyonu (modal'lar için)
function updateSubjectSelects() {
  const subjects = getSubjects();
  const selects = document.querySelectorAll('#sch-subj, #ig-subj, #l-subj');
  selects.forEach(sel => {
    if (!sel) return;
    const cur = sel.value;
    sel.innerHTML = subjects.map(s =>
      `<option value="${s}" ${s === cur ? 'selected' : ''}>${s}</option>`
    ).join('');
  });
}

// Seri/motivasyon durumuna göre özel mesajlar
function getContextualNotifMessage() {
  const streak   = typeof getStreak === 'function' ? getStreak() : 0;
  const today    = typeof todayStr  === 'function' ? todayStr()  : '';
  const todayLogs = typeof studyLog !== 'undefined' ? studyLog.filter(l => l.date === today) : [];
  const lastStudy = typeof studyLog !== 'undefined' && studyLog.length
    ? studyLog.map(l => l.date).sort().reverse()[0] : null;
  const daysSince = lastStudy ? Math.floor((new Date(today) - new Date(lastStudy)) / 86400000) : 999;

  // 3 gün çalışmamış
  if (daysSince >= 3 && daysSince < 6) {
    const msgs3 = [
      `😢 ${daysSince} gündür giriş yok. Serini kaybetmeden dön!`,
      `🕊️ ${daysSince} gündür sessizlik. Seni özledik...`,
      `⚠️ ${daysSince} gün oldu. Küçük bir adım at, bugün!`,
    ];
    return msgs3[Math.floor(Math.random() * msgs3.length)];
  }
  // 6 gün çalışmamış
  if (daysSince >= 6 && daysSince < 10) {
    const msgs6 = [
      `😱 ${daysSince} gündür kayıpsın! Her şey sıfırlanmadan dön.`,
      `🆘 ${daysSince} gün! Rakiplerin çok ilerledi. Acil dön!`,
      `💔 ${daysSince} gündür yok. Seri gitti ama gelecek kurtarılabilir.`,
    ];
    return msgs6[Math.floor(Math.random() * msgs6.length)];
  }
  // 10+ gün
  if (daysSince >= 10) {
    return `🚨 ${daysSince} gündür çalışmıyorsun! Şimdi başlamazsan ne zaman?`;
  }
  // Normal mesaj
  return getNotifMessage();
}
