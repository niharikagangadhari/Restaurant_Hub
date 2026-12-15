import {
  addDoc,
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

export async function createReservation(reservation) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Please sign in to reserve a table.");

  const path = "reservations";
  const payload = {
    restaurantId: String(reservation.restaurantId),
    restaurantOwnerId: String(reservation.restaurantOwnerId),
    restaurantName: String(reservation.restaurantName || "Restaurant").trim().slice(0, 120),
    restaurantAddress: String(reservation.restaurantAddress || "").trim().slice(0, 250),
    restaurantImage: String(reservation.restaurantImage || "").trim().slice(0, 500),
    customerId: uid,
    customerName: String(reservation.customerName || auth.currentUser?.displayName || "Guest").trim().slice(0, 120),
    customerPhone: String(reservation.customerPhone || "").trim().slice(0, 30),
    reservationDate: String(reservation.reservationDate || "").trim().slice(0, 30),
    reservationTime: String(reservation.reservationTime || "").trim().slice(0, 20),
    guests: Math.max(1, Math.min(50, Number(reservation.guests) || 2)),
    specialRequest: String(reservation.specialRequest || "").trim().slice(0, 500),
    status: "Pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, path), payload);
    return { id: ref.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getCustomerReservations(customerId = auth.currentUser?.uid) {
  if (!customerId) return [];
  const path = "reservations";
  try {
    const q = query(
      collection(db, path),
      where("customerId", "==", customerId),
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

export function subscribeCustomerReservations(customerId, onData) {
  if (!customerId) return () => {};
  const path = "reservations";
  const q = query(
    collection(db, path),
    where("customerId", "==", customerId),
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

export async function cancelCustomerReservation(id) {
  const path = `reservations/${id}`;
  try {
    await updateDoc(doc(db, "reservations", id), {
      status: "Cancelled",
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteReservation(id) {
  const path = `reservations/${id}`;
  try {
    await deleteDoc(doc(db, "reservations", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}