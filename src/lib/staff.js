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
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";

export async function getStaffByRestaurant(restaurantId) {
  if (!restaurantId) return [];
  const path = `restaurants/${restaurantId}/staff`;
  try {
    const q = query(collection(db, "restaurants", restaurantId, "staff"), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addStaffMember(restaurantId, employee) {
  const uid = auth.currentUser?.uid;
  if (!uid || !restaurantId) throw new Error("Restaurant not found.");
  const path = `restaurants/${restaurantId}/staff`;

  const payload = {
    restaurantId,
    ownerId: uid,
    name: String(employee.name || "").trim().slice(0, 120),
    email: String(employee.email || "").trim().slice(0, 200),
    phone: String(employee.phone || "").trim().slice(0, 30),
    role: employee.role || "Waiter",
    shift: employee.shift || "Morning",
    status: "Active",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = await addDoc(collection(db, "restaurants", restaurantId, "staff"), payload);
    return { id: ref.id, ...payload };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStaffMember(restaurantId, staffId, updates) {
  const path = `restaurants/${restaurantId}/staff/${staffId}`;
  try {
    await updateDoc(doc(db, "restaurants", restaurantId, "staff", staffId), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStaffMember(restaurantId, staffId) {
  const path = `restaurants/${restaurantId}/staff/${staffId}`;
  try {
    await deleteDoc(doc(db, "restaurants", restaurantId, "staff", staffId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}