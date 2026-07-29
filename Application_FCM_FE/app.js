import { messaging } from "./firebase.js";

const VAPID_KEY =
  "BNgxznnS0Po3ShBUzVxVqXvw37RplgGXVWdwttt8VNLaqNMAVzKMRS_Q0gfovguLX9SFUB7e56Fj4eojhZpsRkg";
const BACKEND_URL = "http://localhost:3000/";

let serviceWorkerRegistration = null;

// ✅ Register Service Worker
async function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    serviceWorkerRegistration = await navigator.serviceWorker.register(
      "/firebase-messaging-sw.js",
    );
    console.log("✅ Service Worker registered");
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

    console.log("🔥 TOKEN:", token);

    $("#tokenBox").val(token);
    $("#status").html(`<span class="text-success">Token generated</span>`);
  } catch (err) {
    console.error(err);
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
  const fcmToken = $("#tokenBox").val();

  if (!fcmToken) return alert("Token is empty!");

  $.ajax({
    url: BACKEND_URL + "notification/admin",
    method: "POST",
    headers: {
      Authorization: "Bearer " + jwtToken,
      "Content-Type": "application/json",
    },
    data: JSON.stringify({
      title: "Test Push Notification",
      body: "This is sent from the frontend test tool!",
      targetUserId: "60b8d295f190000000000000", // Sample target ID
      fcmToken: fcmToken,
    }),
    success: () => {
      $("#status").html(`<span class="text-success">Notification sent</span>`);
    },
    error: (err) => {
      $("#status").html(
        `<span class="text-danger">Failed: ${err.responseJSON?.message || err.statusText}</span>`,
      );
    },
  });
});

// Paste your REAL token here (Get it from Postman by logging in)
const jwtToken =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2YTY5ZWE2MTE4YmVmMWQ2NzdmZDcxNTMiLCJlbWFpbCI6Inlhc21lbjIyNjIwMDVAZ21haWwuY29tIiwiaWF0IjoxNzg1MzM2NjYzLCJleHAiOjE3ODU5NDE0NjN9.SbLKgcoYKpwYwuCvwjrlZ4aMwERaiDqUZnKSOkUxYCM";

// Connect to our backend Server running on port 3000
const socket = io("http://localhost:3000", {
  auth: {
    token: jwtToken,
  },
});

// Listen for a successful connection
socket.on("connect", () => {
  console.log("Successfully connected to the server! Socket ID:", socket.id);
});

// Listen for a disconnection
socket.on("disconnect", () => {
  console.log("Disconnected from the server");
});
