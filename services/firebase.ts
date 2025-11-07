// services/firebase.ts
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  connectAuthEmulator,
} from "firebase/auth";
import {
  getFirestore,
  connectFirestoreEmulator,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCGghT-YPssKZfXBtiHqVh4Du4rdqk2QTQ",
  authDomain: "treescout-cloud.firebaseapp.com",
  projectId: "treescout-cloud",
  storageBucket: "treescout-cloud.firebasestorage.app",
  messagingSenderId: "212476870133",
  appId: "1:212476870133:web:8ac5544aa7c3a1fd8734bc",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const useEmu = (import.meta as any).env?.VITE_USE_EMULATORS === "true" || window.location.hostname === "localhost";
if (useEmu) {
  try {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(db, "127.0.0.1", 8080);
    console.log("⚠️ Using Firebase emulators");
  } catch (e) {
    console.warn("Emulator connect failed (ok in prod):", e);
  }
}

export const ready = (async () => {
  try {
    await signInAnonymously(auth);
    console.log(`✅ Firebase ready: ${useEmu ? "emulator" : "prod"}`);
  } catch (e) {
    console.error("Anonymous sign-in failed:", e);
  }
})();

export { app, auth, db };
