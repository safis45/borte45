// ============================================================
// router.js  —  Ekran geçişleri
// ============================================================

function switchS(name, el) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nb').forEach(b => b.classList.remove('act'));
  const screen = document.getElementById('s-' + name);
  if (!screen) return;
  screen.classList.add('active');
  if (el && el.classList) el.classList.add('act');

  // Sadece hedef ekranı render et
  _renderScreen(name);
}

// Sadece aktif ekranı render eder — tüm uygulamayı değil
function _renderScreen(name) {
  if      (name === 'home')         renderHome();
  else if (name === 'cal')          renderCal();
  else if (name === 'study')        renderStudy();
  else if (name === 'backup')       renderBackup();
  else if (name === 'profile')      renderProfile();
  else if (name === 'achievements') renderAchievements();
  else if (name === 'search')       { renderSearch(); setTimeout(() => document.getElementById('search-input')?.focus(), 80); }
}

// Sadece o an gösterilen ekranı günceller
function renderAll() {
  const a = document.querySelector('.screen.active');
  if (!a) return;
  _renderScreen(a.id.replace('s-', ''));
}
