// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  disableNetwork,
  enableNetwork,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCE29NuGLRKgm_Riv1-M5Aw5Buc13KH7XM",
  authDomain: "nyaysetu-b6926.firebaseapp.com",
  projectId: "nyaysetu-b6926",
  storageBucket: "nyaysetu-b6926.firebasestorage.app",
  messagingSenderId: "551319906553",
  appId: "1:551319906553:web:39e71c35ee039175fc1a28",
  measurementId: "G-N6DZFMD900"
};

// Initialize Firebase App singleton
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Firestore with Long Polling fallback & multi-tab persistent cache
// Prevents ERR_QUIC_PROTOCOL_ERROR.QUIC_TOO_MANY_RTOS and WebChannel Listen stream errors
let db;
try {
  db = initializeFirestore(app, {
    experimentalForceLongPolling: true,
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
  });
} catch {
  // Fallback for Vite HMR when Firestore is already initialized
  db = getFirestore(app);
}

// Cleanly pause/resume Firestore network sync when browser goes offline/online
// Prevents console retry storms & stale-session 400 Bad Request errors on reconnect
if (typeof window !== 'undefined' && !window.__nyaysetuFirestoreNetBound) {
  window.__nyaysetuFirestoreNetBound = true;
  if (navigator.onLine === false) {
    disableNetwork(db).catch(() => {});
  }
  window.addEventListener('offline', () => {
    disableNetwork(db).catch(() => {});
  });
  window.addEventListener('online', () => {
    enableNetwork(db).catch(() => {});
  });
}

// Initialize Services
export const auth = getAuth(app);
export { db };
export const storage = getStorage(app);

// Analytics (safely check browser support)
export let analytics = null;
if (typeof window !== 'undefined') {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  }).catch(() => { });
}

export { app, firebaseConfig };
export default app;
