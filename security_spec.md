# RestaurantHub Firestore Security Specification

## 1. Data Invariants

1. **Identity & PII Isolation**: User profiles (`/users/{userId}`), customer favorites (`/users/{userId}/favorites/{restaurantId}`), private restaurant owner contacts (`/restaurants/{restaurantId}/private/{docId}`), and staff records (`/restaurants/{restaurantId}/staff/{staffId}`) are strictly readable and writable only by their verified owner.
2. **Restaurant Ownership**: A restaurant listing (`/restaurants/{restaurantId}`) can only be created by a verified authenticated user whose `uid` matches `ownerId`, and `ownerId` is immutable after creation.
3. **Master Gate for Restaurant Subcollections**: Menu items (`/restaurants/{restaurantId}/menu_items/{itemId}`), staff (`/restaurants/{restaurantId}/staff/{staffId}`), and private contact docs (`/restaurants/{restaurantId}/private/{docId}`) require the caller to own the parent `/restaurants/{restaurantId}` document (`get(...).data.ownerId == request.auth.uid`).
4. **Relational Integrity for Reservations & Orders**: Every reservation and order must reference an existing `/restaurants/{restaurantId}` document whose `ownerId` matches `restaurantOwnerId` in the payload.
5. **Strict Schema & Bounded Arrays**: Every document enforces required keys (`hasAll`) and allowed keys (`hasOnly`), bounded string sizes, bounded list sizes (`cuisines.size() <= 15`, `diningOptions.size() <= 10`, `amenities.size() <= 10`, `favoriteCuisines.size() <= 20`, `dietaryPreferences.size() <= 15`), and valid document IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time` on creation; `createdAt` is immutable on update and `updatedAt` must equal `request.time`.
7. **Action-Based Updates & Terminal State Locking**:
   - Reservations in terminal states (`Rejected`, `Completed`, `Cancelled`) cannot be updated.
   - Orders in terminal states (`Completed`, `Cancelled`) cannot be updated.
   - Customers can only transition their own active reservation to `Cancelled`.
   - Restaurant owners can only transition status/payment fields allowed for their role.

## 2. The "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)

1. **Identity Spoofing on User Profile**: Authenticated as `userA`, attempt `create /users/userB` with `{ uid: "userA", ... }` -> Denied (`userId != request.auth.uid`).
2. **Unverified Email Write**: Authenticated with `email_verified: false`, attempt `create /restaurants/r1` -> Denied.
3. **Shadow / Ghost Field Injection**: Authenticated as `ownerA`, attempt `create /restaurants/r1` with extra field `{ isVerifiedAdmin: true }` -> Denied (`keys().hasOnly(...)`).
4. **ID Poisoning**: Attempt `create /restaurants/invalid$id!@#` or 200-char ID -> Denied (`isValidId`).
5. **Owner Hijack on Update**: Authenticated as `ownerA`, attempt `update /restaurants/r1` changing `ownerId` to `"attacker"` -> Denied.
6. **PII Read Leak (Staff)**: Authenticated as `customerB`, attempt `get /restaurants/r1/staff/s1` or `list /restaurants/r1/staff` -> Denied.
7. **PII Read Leak (Owner Contact)**: Authenticated as `customerB`, attempt `get /restaurants/r1/private/contact` -> Denied.
8. **Orphaned Reservation**: Attempt `create /reservations/res1` referencing non-existent `restaurantId: "nonexistent"` -> Denied (`exists` / `get`).
9. **Spoofed RestaurantOwnerId on Reservation**: Attempt `create /reservations/res1` for `r1` (owned by `ownerA`) with `restaurantOwnerId: "attacker"` -> Denied.
10. **Terminal State Mutation**: Attempt `update /reservations/res1` (currently `status: "Completed"`) to `{ status: "Accepted" }` -> Denied.
11. **Customer Accepting Own Reservation**: Authenticated as `customerB` (not restaurant owner), attempt `update /reservations/res1` from `Pending` to `Accepted` -> Denied.
12. **Blanket List Scrape on Reservations**: Authenticated as `customerB`, attempt `list /reservations` without filtering `customerId == "customerB"` or `restaurantOwnerId == "customerB"` -> Denied.
