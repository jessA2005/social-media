const firebaseConfig = {
  apiKey: "AIzaSyC1U52Ug_HwI-FxoVe9ylyu6VKYzxZdOaU",
  authDomain: "c45nodeapp.firebaseapp.com",
  projectId: "c45nodeapp",
  storageBucket: "c45nodeapp.firebasestorage.app",
  messagingSenderId: "922109189558",
  appId: "1:922109189558:web:569ba2af4348b2372cb517",
  measurementId: "G-YJPQ6WQBPE"
};

firebase.initializeApp(firebaseConfig);

const messaging = firebase.messaging();

export { messaging };