import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "SUA_API_KEY_AQUI",
    authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "vrum-one.firebaseapp.com",
    projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "vrum-one",
    storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || "vrum-one.firebasestorage.app",
    messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "55192114012",
    appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:55192114012:web:a3079607e60fe48b26a799",
    measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-9QE7TWP3BD"
};

// Initialize Firebase safely
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Authentication and Firestore
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
