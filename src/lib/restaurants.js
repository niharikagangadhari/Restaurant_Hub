import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "./firebase";

const DEFAULT_IMAGES = [
  "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4",
  "https://images.unsplash.com/photo-1552566626-52f8b828add9",
  "https://images.unsplash.com/photo-1513104890138-7c749659a591",
  "https://images.unsplash.com/photo-1568901346375-23c9450c58cd",
];

export async function getPublishedRestaurants() {
  const path = "restaurants";
  try {
    const q = query(
      collection(db, path),
      where("isPublished", "==", true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getRestaurantById(id) {
  if (!id) return null;
  const path = `restaurants/${id}`;
  try {
    const snap = await getDoc(doc(db, "restaurants", id));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getMyRestaurant(ownerId = auth.currentUser?.uid) {
  if (!ownerId) return null;
  const path = "restaurants";
  try {
    const q = query(
      collection(db, path),
      where("ownerId", "==", ownerId),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const first = snap.docs[0];
    return { id: first.id, ...first.data() };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPrivateContact(restaurantId) {
  if (!restaurantId) return null;
  const path = `restaurants/${restaurantId}/private/contact`;
  try {
    const snap = await getDoc(doc(db, "restaurants", restaurantId, "private", "contact"));
    return snap.exists() ? snap.data() : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveRestaurant(restaurantInput, privateInput, existingId = null) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Please sign in first.");

  const cuisines = (restaurantInput.cuisines || [])
    .slice(0, 15)
    .map((c) => String(c).slice(0, 60));
  const diningOptions = (restaurantInput.diningOptions || [])
    .slice(0, 10)
    .map((d) => String(d).slice(0, 60));
  const amenities = (restaurantInput.amenities || [])
    .slice(0, 10)
    .map((a) => String(a).slice(0, 60));

  const basePayload = {
    restaurantName: String(restaurantInput.restaurantName || "").trim().slice(0, 120),
    description: String(restaurantInput.description || "").trim().slice(0, 1500),
    address: String(restaurantInput.address || "").trim().slice(0, 250),
    city: String(restaurantInput.city || "").trim().slice(0, 80),
    state: String(restaurantInput.state || "").trim().slice(0, 80),
    pincode: String(restaurantInput.pincode || "").trim().slice(0, 20),
    cuisines,
    diningOptions,
    openingTime: String(restaurantInput.openingTime || "10:00").slice(0, 20),
    closingTime: String(restaurantInput.closingTime || "23:00").slice(0, 20),
    averageCost: Math.max(0, Math.min(100000, Number(restaurantInput.averageCost) || 0)),
    tables: Math.max(0, Math.min(1000, Number(restaurantInput.tables) || 0)),
    amenities,
    imageUrl: String(restaurantInput.imageUrl || DEFAULT_IMAGES[0]).trim().slice(0, 500),
    isPublished: restaurantInput.isPublished !== false,
    updatedAt: serverTimestamp(),
  };

  let restaurantId = existingId;
  if (existingId) {
    const path = `restaurants/${existingId}`;
    try {
      await updateDoc(doc(db, "restaurants", existingId), basePayload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    const path = "restaurants";
    try {
      const ref = await addDoc(collection(db, path), {
        ...basePayload,
        ownerId: uid,
        rating: 4.7,
        createdAt: serverTimestamp(),
      });
      restaurantId = ref.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  if (privateInput && restaurantId) {
    const contactRef = doc(db, "restaurants", restaurantId, "private", "contact");
    const contactPath = `restaurants/${restaurantId}/private/contact`;
    const contactPayload = {
      ownerName: String(privateInput.ownerName || auth.currentUser?.displayName || "Owner").trim().slice(0, 120),
      businessEmail: String(privateInput.businessEmail || auth.currentUser?.email || "").trim().slice(0, 200),
      phone: String(privateInput.phone || "").trim().slice(0, 30),
      updatedAt: serverTimestamp(),
    };
    try {
      const existingContact = await getDoc(contactRef);
      if (existingContact.exists()) {
        await updateDoc(contactRef, contactPayload);
      } else {
        await setDoc(contactRef, {
          ...contactPayload,
          ownerId: uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, contactPath);
    }
  }

  return restaurantId;
}

export async function seedDemoRestaurants() {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Sign in to load sample restaurants.");

  const samples = [
    {
      restaurantName: "Paradise Biryani",
      description: "Authentic Hyderabadi biryani with traditional spices and family-friendly dining.",
      address: "Hitech City Main Rd",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500081",
      cuisines: ["Indian", "South Indian"],
      diningOptions: ["Dine-In", "Takeaway", "Delivery"],
      openingTime: "10:00",
      closingTime: "23:00",
      averageCost: 850,
      tables: 42,
      amenities: ["Parking", "Free Wi-Fi", "Air Conditioned"],
      imageUrl: DEFAULT_IMAGES[0],
      rating: 4.8,
    },
    {
      restaurantName: "Barbeque Nation",
      description: "Live-on-the-table grill buffet experience with global starters and desserts.",
      address: "Gachibowli Circle",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500032",
      cuisines: ["North Indian", "Buffet"],
      diningOptions: ["Dine-In", "Buffet", "Private Dining"],
      openingTime: "12:00",
      closingTime: "23:00",
      averageCost: 1400,
      tables: 24,
      amenities: ["Parking", "Air Conditioned", "Wheelchair Accessible"],
      imageUrl: DEFAULT_IMAGES[1],
      rating: 4.6,
    },
    {
      restaurantName: "Napoli Woodfire Pizzeria",
      description: "Artisanal sourdough pizzas baked in a traditional Italian brick oven.",
      address: "Jubilee Hills Road 36",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500033",
      cuisines: ["Italian", "Cafe"],
      diningOptions: ["Dine-In", "Outdoor Seating", "Takeaway"],
      openingTime: "11:00",
      closingTime: "23:30",
      averageCost: 1100,
      tables: 18,
      amenities: ["Free Wi-Fi", "Outdoor Seating", "Pet Friendly"],
      imageUrl: DEFAULT_IMAGES[2],
      rating: 4.7,
    },
  ];

  const createdIds = [];
  for (const sample of samples) {
    try {
      const ref = await addDoc(collection(db, "restaurants"), {
        ...sample,
        ownerId: uid,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      createdIds.push(ref.id);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, "restaurants");
    }
  }
  return createdIds;
}