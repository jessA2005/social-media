importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.7.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyC1U52Ug_HwI-FxoVe9ylyu6VKYzxZdOaU",
  authDomain: "c45nodeapp.firebaseapp.com",
  projectId: "c45nodeapp",
  storageBucket: "c45nodeapp.firebasestorage.app",
  messagingSenderId: "922109189558",
  appId: "1:922109189558:web:569ba2af4348b2372cb517",
  measurementId: "G-YJPQ6WQBPE"
});

const messaging = firebase.messaging();

// ✅ Background Notifications
messaging.onBackgroundMessage((payload) => {
  console.log("[SW] Background message:", payload);

  self.registration.showNotification(
    payload.data?.title || "New Notification",
    {
      body: payload.data?.body || "You have a message",
      icon: "/firebase-logo.png"
    }
  );
});