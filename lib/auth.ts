// lib/auth.ts
import { auth } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from "firebase/auth";

// Sign Up
export const signUp = (email: string, password: string) =>
  createUserWithEmailAndPassword(auth, email, password);

// Login
export const logIn = (email: string, password: string) =>
  signInWithEmailAndPassword(auth, email, password);

// Logout
export const logOut = () => signOut(auth);

// Password Reset
export const resetPassword = (email: string) =>
  sendPasswordResetEmail(auth, email);

// Update Display Name
export const updateDisplayName = (name: string) => {
  if (!auth.currentUser) throw new Error('Not logged in');
  return updateProfile(auth.currentUser, { displayName: name });
};
