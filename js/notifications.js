// ============================================================
// notifications.js  —  Bildirim sistemi
// ============================================================

function requestNotificationPermission() {
  if ('Notification' in window &&
      Notification.permission !== 'granted' &&
      Notification.permission !== 'denied') {
    Notification.requestPermission();
  }
}

function sendNotification(title, body) {
  if ('Notification' in window && Notification.permission === 'granted') {
    new Notification(title, { body });
  }
}
