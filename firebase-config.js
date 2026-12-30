// Firebase configuration for বন্ধু আড্ডা
// Firebase Web API key is intended to be present in client apps.
// Protect your data with Firestore Security Rules and authorized domains.
const firebaseConfig = {
  apiKey: "AIzaSyBK57sabbjOh4Fjht3hRW81m3clHXRtV00",
  authDomain: "amader-company-6f237.firebaseapp.com",
  projectId: "amader-company-6f237",
  storageBucket: "amader-company-6f237.firebasestorage.app",
  messagingSenderId: "715968984248",
  appId: "1:715968984248:web:4ff5a921347ed017bb704d",
  measurementId: "G-Y7XR9LCDEZ"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
