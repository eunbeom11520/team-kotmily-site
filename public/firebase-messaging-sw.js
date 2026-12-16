
importScripts(
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js"
);
importScripts(
  "https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js"
);

firebase.initializeApp({
  apiKey: "AIzaSyCJWK7Cy1_8arPnxkv27ArH8DQ2wjEHUrQ",
  authDomain: "team-kotmily-site.firebaseapp.com",
  projectId: "team-kotmily-site",
  storageBucket: "team-kotmily-site.firebasestorage.app",
  messagingSenderId: "215024581670",
  appId: "1:215024581670:web:b186fc39737e1a628dfae7",
  measurementId: "G-JE5K02RR2D"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notification = payload.notification || {};
  const data = payload.data || {};

  self.registration.showNotification(
    notification.title || data.title || "Team Kotmily",
    {
      body:
        notification.body ||
        data.body ||
        "새로운 알림이 도착했습니다.",
      icon: "./team-logo.png",
      badge: "./team-logo.png",
      data: {
        url: data.url || "./"
      }
    }
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const targetUrl = new URL(
    event.notification.data?.url || "./",
    self.registration.scope
  ).href;

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then((windowClients) => {
      for (const client of windowClients) {
        if (
          client.url.startsWith(self.registration.scope) &&
          "focus" in client
        ) {
          return client.focus();
        }
      }

      return clients.openWindow(targetUrl);
    })
  );
});
