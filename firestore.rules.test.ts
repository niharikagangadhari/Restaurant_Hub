// Phase 0 Security Test Specification for RestaurantHub Firestore Rules
// Intended to be run against the Firebase Emulator Suite (@firebase/rules-unit-testing).

import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { doc, getDoc, getDocs, setDoc, updateDoc, collection, query, where, serverTimestamp } from "firebase/firestore";
import fs from "node:fs";

export async function runDirtyDozenSuite() {
  const testEnv = await initializeTestEnvironment({
    projectId: "delta-zodiac-vdrm3",
    firestore: { rules: fs.readFileSync("firestore.rules", "utf8") },
  });

  const ownerDb = testEnv.authenticatedContext("ownerA", { email_verified: true }).firestore();
  const customerDb = testEnv.authenticatedContext("customerB", { email_verified: true }).firestore();
  const unverifiedDb = testEnv.authenticatedContext("unverifiedC", { email_verified: false }).firestore();

  // Seed parent restaurant via security-disabled context
  await testEnv.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, "restaurants", "r1"), {
      ownerId: "ownerA",
      restaurantName: "Paradise Biryani",
      description: "Authentic cuisine",
      address: "Hitech City",
      city: "Hyderabad",
      state: "Telangana",
      pincode: "500081",
      cuisines: ["Indian"],
      diningOptions: ["Dine-In"],
      openingTime: "10:00",
      closingTime: "23:00",
      averageCost: 800,
      tables: 20,
      amenities: ["Wi-Fi"],
      imageUrl: "https://example.com/img.jpg",
      rating: 4.8,
      isPublished: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  // 1. Identity spoofing on user profile
  await assertFails(setDoc(doc(ownerDb, "users", "customerB"), { uid: "ownerA", fullName: "Spoof", email: "a@b.com", accountType: "customer", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  // 2. Unverified email write
  await assertFails(setDoc(doc(unverifiedDb, "restaurants", "r2"), { ownerId: "unverifiedC" }));
  // 3. Shadow field injection
  await assertFails(setDoc(doc(ownerDb, "restaurants", "r2"), { ownerId: "ownerA", restaurantName: "Test", address: "Addr", city: "City", cuisines: ["Indian"], tables: 5, isPublished: true, isVerifiedAdmin: true, createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  // 4. ID poisoning
  await assertFails(setDoc(doc(ownerDb, "restaurants", "bad$id!"), { ownerId: "ownerA" }));
  // 5. Owner hijack on update
  await assertFails(updateDoc(doc(ownerDb, "restaurants", "r1"), { ownerId: "customerB", updatedAt: serverTimestamp() }));
  // 6. PII read leak (staff)
  await assertFails(getDocs(collection(customerDb, "restaurants", "r1", "staff")));
  // 7. PII read leak (private contact)
  await assertFails(getDoc(doc(customerDb, "restaurants", "r1", "private", "contact")));
  // 8. Orphaned reservation
  await assertFails(setDoc(doc(customerDb, "reservations", "res1"), { restaurantId: "missing", restaurantOwnerId: "ownerA", restaurantName: "Missing", customerId: "customerB", customerName: "Bob", customerPhone: "123456", reservationDate: "2026-12-20", reservationTime: "19:00", guests: 2, status: "Pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  // 9. Spoofed restaurantOwnerId on reservation
  await assertFails(setDoc(doc(customerDb, "reservations", "res2"), { restaurantId: "r1", restaurantOwnerId: "customerB", restaurantName: "Paradise Biryani", customerId: "customerB", customerName: "Bob", customerPhone: "123456", reservationDate: "2026-12-20", reservationTime: "19:00", guests: 2, status: "Pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  // 10-11. Valid reservation create then terminal state & unauthorized accept
  await assertSucceeds(setDoc(doc(customerDb, "reservations", "res3"), { restaurantId: "r1", restaurantOwnerId: "ownerA", restaurantName: "Paradise Biryani", customerId: "customerB", customerName: "Bob", customerPhone: "123456", reservationDate: "2026-12-20", reservationTime: "19:00", guests: 2, status: "Pending", createdAt: serverTimestamp(), updatedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(customerDb, "reservations", "res3"), { status: "Accepted", updatedAt: serverTimestamp() }));
  // 12. Blanket list scrape on reservations
  await assertFails(getDocs(query(collection(customerDb, "reservations"), where("restaurantOwnerId", "==", "ownerA"))));

  await testEnv.cleanup();
}
