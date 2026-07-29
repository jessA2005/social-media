importScripts(
  "https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js",
);

firebase.initializeApp({
  apiKey: "AIzaSyDYhd0ifjmvnoMz_22LfNTxjlYfIi_j1Wk",
  authDomain: "social-app-b944c.firebaseapp.com",
  projectId: "social-app-b944c",
  storageBucket: "social-app-b944c.firebasestorage.app",
  messagingSenderId: "663379177062",
  appId: "1:663379177062:web:661b4d6d114c03a5c707a7",
  measurementId: "G-5ECNKB4B1F",
});

const messaging = firebase.messaging();

// ✅ Background Notifications
messaging.onBackgroundMessage((payload) => {
  console.log("[SW] Background message:", payload);

  self.registration.showNotification(
    payload.data?.title || "New Notification",
    {
      body: payload.data?.body || "You have a message",
      // icon: "/firebase-logo.png"
    },
  );
});
