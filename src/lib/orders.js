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

export async function createOrder(order) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Please sign in first.");

  const path = "orders";
  const payload = {
    restaurantId: String(order.restaurantId),
    restaurantOwnerId: String(order.restaurantOwnerId),
    restaurantName: String(order.restaurantName || "Restaurant").trim().slice(0, 120),
    customerId: uid,
    customerName: String(order.customerName || auth.currentUser?.displayName || "Guest").trim().slice(0, 120),
    customerPhone: String(order.customerPhone || "").trim().slice(0, 30),
    tableNumber: String(order.tableNumber || "Takeaway").trim().slice(0, 30),
    itemsSummary: String(order.itemsSummary || "").trim().slice(0, 500),
    total: Math.max(0, Math.min(1000000, Number(order.total) || 0)),
    status: "Pending",
    paymentStatus: order.paymentStatus === "Paid" ? "Paid" : "Pending",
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

export function subscribeRestaurantOrders(ownerId, onData) {
  if (!ownerId) return () => {};
  const path = "orders";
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

export async function getCustomerOrders(customerId = auth.currentUser?.uid) {
  if (!customerId) return [];
  const path = "orders";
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

export async function updateOrderStatus(id, status, paymentStatus = null) {
  const path = `orders/${id}`;
  const updates = {
    status,
    updatedAt: serverTimestamp(),
  };
  if (paymentStatus) {
    updates.paymentStatus = paymentStatus;
  }
  try {
    await updateDoc(doc(db, "orders", id), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteOrder(id) {
  const path = `orders/${id}`;
  try {
    await deleteDoc(doc(db, "orders", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}