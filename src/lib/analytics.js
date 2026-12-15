import {
  collection,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";

export async function getRestaurantAnalytics(ownerId = auth.currentUser?.uid, restaurantId = null) {
  if (!ownerId) {
    return {
      totalOrders: 0,
      pendingOrders: 0,
      completedOrders: 0,
      totalReservations: 0,
      pendingReservations: 0,
      acceptedReservations: 0,
      revenue: 0,
      menuCount: 0,
      staffCount: 0,
      recentOrders: [],
      todayReservations: [],
    };
  }

  let orders = [];
  let reservations = [];
  let menuCount = 0;
  let staffCount = 0;

  try {
    const ordersSnap = await getDocs(
      query(collection(db, "orders"), where("restaurantOwnerId", "==", ownerId), limit(100))
    );
    orders = ordersSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "orders");
  }

  try {
    const resSnap = await getDocs(
      query(collection(db, "reservations"), where("restaurantOwnerId", "==", ownerId), limit(100))
    );
    reservations = resSnap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "reservations");
  }

  if (restaurantId) {
    try {
      const menuSnap = await getDocs(
        query(
          collection(db, "restaurants", restaurantId, "menu_items"),
          where("restaurantId", "==", restaurantId),
          limit(100)
        )
      );
      menuCount = menuSnap.size;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `restaurants/${restaurantId}/menu_items`);
    }

    try {
      const staffSnap = await getDocs(
        query(collection(db, "restaurants", restaurantId, "staff"), limit(100))
      );
      staffCount = staffSnap.size;
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `restaurants/${restaurantId}/staff`);
    }
  }

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "Pending" || o.status === "Preparing").length;
  const completedOrders = orders.filter((o) => o.status === "Completed").length;
  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + Number(o.total || 0), 0);

  return {
    totalOrders,
    pendingOrders,
    completedOrders,
    totalReservations: reservations.length,
    pendingReservations: reservations.filter((r) => r.status === "Pending").length,
    acceptedReservations: reservations.filter((r) => r.status === "Accepted").length,
    revenue,
    menuCount,
    staffCount,
    recentOrders: orders.slice(0, 5),
    todayReservations: reservations.slice(0, 5),
  };
}