import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "./firebase";

export async function getMenuItemsByRestaurant(restaurantId) {
  if (!restaurantId) return [];
  const path = `restaurants/${restaurantId}/menu_items`;
  try {
    const q = query(
      collection(db, "restaurants", restaurantId, "menu_items"),
      where("restaurantId", "==", restaurantId),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addMenuItem(restaurantId, item) {
  if (!restaurantId) throw new Error("Restaurant not found. Save restaurant info first.");
  const path = `restaurants/${restaurantId}/menu_items`;
  const payload = {
    restaurantId,
    itemName: String(item.name || "").trim().slice(0, 120),
    description: String(item.description || "").trim().slice(0, 500),
    category: String(item.category || "Starters").trim().slice(0, 60),
    price: Math.max(0, Math.min(100000, Number(item.price) || 0)),
    prepTime: String(item.prepTime || "").trim().slice(0, 40),
    isVeg: item.type === "Veg",
    available: item.available !== false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, "restaurants", restaurantId, "menu_items"), payload);
    return { id: ref.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleMenuItemAvailability(restaurantId, itemId, available) {
  const path = `restaurants/${restaurantId}/menu_items/${itemId}`;
  try {
    await updateDoc(doc(db, "restaurants", restaurantId, "menu_items", itemId), {
      available: Boolean(available),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMenuItem(restaurantId, itemId) {
  const path = `restaurants/${restaurantId}/menu_items/${itemId}`;
  try {
    await deleteDoc(doc(db, "restaurants", restaurantId, "menu_items", itemId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}