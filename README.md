# Kişisel Asistan

Mobil uyumlu, çevrimdışı çalışan kişisel planlama uygulaması.

## Klasör Yapısı

```
KisiselAsistan/
├── index.html              ← Giriş noktası, tüm HTML
│
├── css/
│   ├── variables.css       ← Renkler, temalar (light/dark)
│   ├── base.css            ← Reset, genel stiller, form, buton, kart
│   ├── layout.css          ← Header, navbar, modal
│   ├── home.css            ← Görev kartları, streak
│   ├── calendar.css        ← Takvim grid, seçili gün
│   ├── study.css           ← Çalışma ekranı, haftalık hedef
│   ├── pomodoro.css        ← Timer, kontrol butonları
│   └── exams.css           ← Deneme kartları, yedekleme paneli
│
└── js/
    ├── helpers.js          ← Saf yardımcı fonksiyonlar (tarih, renk, sanitize)
    ├── notifications.js    ← Web Notifications API
    ├── storage.js          ← localStorage + IndexedDB, export/import
    ├── ui.js               ← Tema, modal açma/kapama, grafik yardımcıları
    ├── router.js           ← Ekran geçişleri (switchS, renderAll)
    ├── app.js              ← Global state, init, DOMContentLoaded
    │
    └── pages/
        ├── home.js         ← renderHome, görev CRUD, tekrarlayan görevler
        ├── calendar.js     ← renderCal, takvim navigasyonu
        ├── study.js        ← Tüm ders sekmeleri, pomodoro bağlantısı, istatistik
        ├── pomodoro.js     ← Timer, otomatik döngü, ağaç sistemi
        ├── exams.js        ← TYT/AYT/KPSS deneme takibi, net grafikleri
        └── settings.js     ← PDF rapor, yedekleme, veri silme
```

## JS Yükleme Sırası

`index.html` içindeki script sırası önemlidir:

1. `helpers.js` — bağımsız, hep önce
2. `notifications.js`
3. `storage.js` — helpers gerektirir
4. `ui.js` — storage ve helpers gerektirir
5. `router.js` — render fonksiyonlarına referans verir
6. `pages/*.js` — birbirinden bağımsız, app.js'den önce
7. `app.js` — hepsini başlatır

## Veri Akışı

```
localStorage  ←→  storage.js  ←→  global state (tasks, studyLog, ...)
IndexedDB     ←→  storage.js       (yedek katman)
```

## Yeni Özellik Eklemek

1. İlgili CSS'i uygun dosyaya ekle (veya yeni `.css` oluştur + `index.html`'de bağla)
2. Sayfa mantığını `js/pages/` içine yaz
3. State gerektiriyorsa `app.js`'e global değişken ekle
4. `storage.js`'deki `saveData`/`loadData`'ya alanı ekle
5. `router.js`'de `switchS`/`renderAll`'a ekle
