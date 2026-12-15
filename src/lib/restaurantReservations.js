import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";

export async function getRestaurantReservations(ownerId = auth.currentUser?.uid) {
  if (!ownerId) return [];
  const path = "reservations";
  try {
    const q = query(
      collection(db, path),
      where("restaurantOwnerId", "==", ownerId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export function subscribeRestaurantReservations(ownerId, onData) {
  if (!ownerId) return () => {};
  const path = "reservations";
  const q = query(
    collection(db, path),
    where("restaurantOwnerId", "==", ownerId),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const rows = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      onData(rows);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, path)
  );
}

export async function updateReservationStatus(id, status) {
  const path = `reservations/${id}`;
  try {
    await updateDoc(doc(db, "reservations", id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function removeRestaurantReservation(id) {
  const path = `reservations/${id}`;
  try {
    await deleteDoc(doc(db, "reservations", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}