import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";

export async function getFavorites(userId = auth.currentUser?.uid) {
  if (!userId) return [];
  const path = `users/${userId}/favorites`;
  try {
    const q = query(collection(db, "users", userId, "favorites"), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addFavorite(userId, restaurant) {
  if (!userId || !restaurant?.id) throw new Error("Sign in to save favorites.");
  const path = `users/${userId}/favorites/${restaurant.id}`;
  const payload = {
    restaurantId: restaurant.id,
    restaurantName: String(restaurant.restaurantName || restaurant.name || "Restaurant").slice(0, 120),
    cuisine: Array.isArray(restaurant.cuisines)
      ? restaurant.cuisines.join(" • ").slice(0, 150)
      : String(restaurant.cuisine || "").slice(0, 150),
    city: String(restaurant.city || restaurant.location || "").slice(0, 80),
    rating: Number(restaurant.rating) || 4.7,
    imageUrl: String(restaurant.imageUrl || restaurant.image || "").slice(0, 500),
    createdAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, "users", userId, "favorites", restaurant.id), payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeFavorite(userId, restaurantId) {
  if (!userId || !restaurantId) return;
  const path = `users/${userId}/favorites/${restaurantId}`;
  try {
    await deleteDoc(doc(db, "users", userId, "favorites", restaurantId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
