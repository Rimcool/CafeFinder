// lib/firebase.ts
import { initializeApp, getApps } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyDgGJy5qzOie1YQ9FtuBRLzIM9mL4weGqM",
  authDomain: "cafefinder-70561.firebaseapp.com",
  projectId: "cafefinder-70561",
  storageBucket: "cafefinder-70561.firebasestorage.app",
  messagingSenderId: "344535436170",
  appId: "1:344535436170:web:9a15ff772460b364641673",
};

// Prevent duplicate initialization
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = initializeAuth(app, {
  persistence: indexedDBLocalPersistence,
});

export const db = getFirestore(app);
