# RestaurantHub

RestaurantHub is a two-sided restaurant discovery and operations app. Customers can explore restaurants, browse menus, place demo orders, save favorites, and request table reservations. Restaurant owners can manage their profile, menu, staff, incoming reservations, and orders.

The project is built as a React web app with Firebase Authentication and Cloud Firestore. Firestore rules are included in [`firestore.rules`](firestore.rules).

## Features

### For customers

- Sign in with Google and choose a customer or restaurant-owner portal.
- Browse published restaurants, search the directory, and filter by cuisine.
- View restaurant details and available menu items.
- Add menu items to an order and follow its status.
- Request a table reservation and track its status.
- Save favorite restaurants and update food preferences.

### For restaurant owners

- Create and update a restaurant profile.
- Add menu items, group them by category, and change availability.
- Add staff members and update their active status.
- Review reservations and accept, reject, complete, or remove them.
- Track incoming orders and update their status.
- View dashboard and analytics summaries.

Reservation and order changes sync through Firestore listeners. The app does not process payments; payment status is demo workflow data.

## Tech stack

- React 19 and React Router
- Vite
- Tailwind CSS
- Firebase Authentication with Google sign-in
- Cloud Firestore
- Lucide React

## Run locally

### Requirements

- Node.js and npm
- A Firebase project with Google sign-in enabled
- A Cloud Firestore database whose database ID matches the app configuration

### Setup

1. Clone the repository and install packages:

   ```bash
   git clone https://github.com/niharikagangadhari/Restaurant_Hub.git
   cd Restaurant_Hub
   npm install
   ```

2. Configure the Firebase web app in `firebase-applet-config.json`. The app reads the Firebase project settings and `firestoreDatabaseId` from this file. For your own Firebase project, replace the values with that project's web app configuration and create a Firestore database with the matching ID.

3. In Firebase Console, enable **Authentication → Google** and add your local development host to the authorized domains.

4. Publish the contents of `firestore.rules` to the configured Firestore database. The rules require verified accounts and restrict private data and write actions by ownership. Deploy rules before using the app; the client configuration does not publish them automatically.

5. Start the development server:

   ```bash
   npm run dev
   ```

   Open the local URL printed by Vite (the project defaults to port `3000`).

## Try the demo flow

1. Sign in with Google and choose the customer or owner portal.
2. Open **Restaurants** and choose **Load Sample Restaurants** to add sample listings to the directory.
3. Open a restaurant to browse its details and menu. Owners can add menu items from **Menu**.
4. Submit a reservation or place a demo order as a customer.
5. Switch to the restaurant-owner account that owns the listing to review the reservation or update the order status.

Sample listings are written to the configured Firestore database, so they persist beyond the current browser session.

## Firestore data and access

- `users/{uid}` stores the signed-in user's profile and preferences.
- `users/{uid}/favorites/{restaurantId}` stores that user's saved restaurants.
- `restaurants/{restaurantId}` stores the public restaurant listing.
- `restaurants/{restaurantId}/private/contact` stores owner contact details.
- `restaurants/{restaurantId}/menu_items/{itemId}` stores menu items.
- `restaurants/{restaurantId}/staff/{staffId}` stores the restaurant's staff directory.
- `reservations/{reservationId}` and `orders/{orderId}` store customer and restaurant workflows.

The rules in `firestore.rules` deny access by default, then grant access based on the signed-in user and restaurant ownership. Customers can access their own reservations and orders; restaurant owners can manage records associated with their restaurant. Review and publish these rules in the Firebase project used for deployment.

## Available commands

```bash
npm run dev      # Start the Vite development server
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
npm run lint     # Run ESLint
```

## Current scope

RestaurantHub is a prototype for restaurant discovery and day-to-day reservation and order workflows. It has no payment gateway, and sample restaurants are illustrative data. A hosted demo is not currently linked from this repository.

## Author

G. Niharika  
Institute of Aeronautical Engineering (IARE)
