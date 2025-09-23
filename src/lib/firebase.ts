// src/lib/firebase.ts
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// Firestore will be dynamically imported only on client to avoid HMR crash
let db: ReturnType<typeof import("firebase/firestore").getFirestore> | null = null;

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Guard against missing API key
if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes("your_api_key")) {
  throw new Error(
    "Firebase API key is missing or is still a placeholder. Please update your .env file."
  );
}

// Initialize app (shared between client + server)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// Function to get Firestore safely
export async function getDB() {
  if (!db) {
    const { getFirestore } = await import("firebase/firestore");
    db = getFirestore(app);
  }
  return db;
}

export { app, auth };
