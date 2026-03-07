// lib/favorites.ts
import { db, auth } from "./firebase";
import {
  doc,
  setDoc,
  deleteDoc,
  getDocs,
  getDoc,
  collection,
  query,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";

// Save a cafe to favorites
export const saveCafe = async (cafe: any) => {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Not logged in");

  const ref = doc(db, "favorites", uid, "cafes", cafe.place_id);
  await setDoc(ref, {
    name: cafe.name,
    address: cafe.vicinity,
    photo: cafe.photos?.[0]?.photo_reference ?? null,
    rating: cafe.rating,
    savedAt: serverTimestamp(),
  });
};

// Remove a cafe from favorites
export const removeCafe = async (placeId: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  await deleteDoc(doc(db, "favorites", uid, "cafes", placeId));
};

// Define the type for favorite cafe data
export interface FavoriteCafeData {
  name: string;
  address: string;
  photo?: string;
  rating?: number;
  savedAt: any;
}

// Define the complete type that includes id
export interface FavoriteCafe extends FavoriteCafeData {
  id: string;
}

// Get all favorites
export const getFavorites = async (): Promise<FavoriteCafe[]> => {
  const uid = auth.currentUser?.uid;
  if (!uid) return [];
  const q = query(
    collection(db, "favorites", uid, "cafes"),
    orderBy("savedAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as FavoriteCafe));
};

// Check if a cafe is already saved
export const isFavorited = async (placeId: string) => {
  const uid = auth.currentUser?.uid;
  if (!uid) return false;
  const ref = doc(db, "favorites", uid, "cafes", placeId);
  const snap = await getDoc(ref);
  return snap.exists();
};