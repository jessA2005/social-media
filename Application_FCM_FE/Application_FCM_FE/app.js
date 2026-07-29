import { messaging } from "./firebase.js";

const VAPID_KEY =
  "BArV2zXtFyX_fwJ6-84VqPIHE_wMhPOGiMizQqj1LN37zDAdmD-WTcqau_8VKnl0LdZVFVQcLcbmxegN6QHuX4M";
const BACKEND_URL = "http://localhost:3000/send-notification";

let serviceWorkerRegistration = null;

// ✅ Register Service Worker
async function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    try {
      serviceWorkerRegistration = await navigator.serviceWorker.register(
        "./firebase-messaging-sw.js",
      );
      console.log("✅ Service Worker registered");
    } catch (e) {
      console.error("Service worker registration failed:", e);
    }
  }
}
registerServiceWorker();

// ✅ Get Token
async function getFcmToken() {
  try {
    const permission = await Notification.requestPermission();

    if (permission !== "granted") {
      alert("Permission denied");
      return;
    }

    const token = await messaging.getToken({
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration,
    });
    localStorage.setItem("fcm_token", token);
    console.log("🔥 TOKEN:", token);

    $("#tokenBox").val(token);
    $("#status").html(`<span class="text-success">Token generated</span>`);
  } catch (err) {
    console.error("Token error:", err);
    $("#status").html(
      `<span class="text-danger">Error: ${err.message || err}</span>`,
    );
    alert(
      `Failed to get token: ${err.message || err}\nMake sure you're using a web server (http/localhost) and not file://`,
    );
  }
}

$("#getTokenBtn").click(getFcmToken);

// ✅ Foreground Notifications (IMPORTANT)
messaging.onMessage((payload) => {
  console.log("📩 Foreground message:", payload);

  if (Notification.permission === "granted") {
    new Notification(payload.data?.title || "New Notification", {
      body: payload.data?.body || "You have a message",
      icon: "/firebase-logo.png",
    });
  }
});

// ✅ Send Notification
$("#sendTestBtn").click(() => {
  const token = $("#tokenBox").val();

  if (!token) return alert("Token is empty!");

  $.ajax({
    url: BACKEND_URL,
    method: "POST",
    contentType: "application/json",
    data: JSON.stringify({ token }), // body
    success: () => {
      $("#status").html(`<span class="text-success">Notification sent</span>`);
    },
    error: () => {
      $("#status").html(`<span class="text-danger">Failed</span>`);
    },
  });
});
//
const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log("Successfully connected with Socket ID:", socket.id);
});
