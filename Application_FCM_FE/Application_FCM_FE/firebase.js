const firebaseConfig = {
  apiKey: "AIzaSyDYhd0ifjmvnoMz_22LfNTxjlYfIi_j1Wk",
  authDomain: "social-app-b944c.firebaseapp.com",
  projectId: "social-app-b944c",
  storageBucket: "social-app-b944c.firebasestorage.app",
  messagingSenderId: "663379177062",
  appId: "1:663379177062:web:661b4d6d114c03a5c707a7",
  measurementId: "G-5ECNKB4B1F",
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

export { messaging };
