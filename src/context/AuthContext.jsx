import { createContext, useContext, useEffect, useState } from "react";
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from "../lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  async function loadProfile(uid) {
    const path = `users/${uid}`;
    try {
      const snap = await getDoc(doc(db, "users", uid));
      if (snap.exists()) {
        const data = snap.data();
        setProfile(data);
        return data;
      }
      setProfile(null);
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await loadProfile(firebaseUser.uid);
        } catch (err) {
          console.error(err);
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  async function signInWithGoogle(preferredAccountType = null, customFullName = null) {
    const result = await signInWithPopup(auth, googleProvider);
    const fbUser = result.user;
    const path = `users/${fbUser.uid}`;
    const userRef = doc(db, "users", fbUser.uid);

    let existingSnap;
    try {
      existingSnap = await getDoc(userRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, path);
    }

    if (existingSnap.exists()) {
      const existingData = existingSnap.data();
      if (
        preferredAccountType &&
        existingData.accountType !== preferredAccountType
      ) {
        const nextName =
          customFullName?.trim().slice(0, 120) || existingData.fullName;
        try {
          await updateDoc(userRef, {
            accountType: preferredAccountType,
            fullName: nextName,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, path);
        }
        const updated = await loadProfile(fbUser.uid);
        return { user: fbUser, profile: updated, isNew: false };
      }
      setProfile(existingData);
      return { user: fbUser, profile: existingData, isNew: false };
    }

    const accountType =
      preferredAccountType === "restaurant" ? "restaurant" : "customer";
    const fullName = (
      customFullName?.trim() ||
      fbUser.displayName ||
      fbUser.email?.split("@")[0] ||
      "Guest User"
    ).slice(0, 120);

    const newProfile = {
      uid: fbUser.uid,
      fullName,
      email: (fbUser.email || "").slice(0, 200),
      accountType,
      favoriteCuisines: [],
      dietaryPreferences: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(userRef, newProfile);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }

    const saved = await loadProfile(fbUser.uid);
    return { user: fbUser, profile: saved, isNew: true };
  }

  async function updateUserPreferences(favoriteCuisines, dietaryPreferences) {
    if (!user) throw new Error("Please sign in first.");
    const path = `users/${user.uid}`;
    const cleanCuisines = (favoriteCuisines || []).slice(0, 20).map((s) => String(s).slice(0, 60));
    const cleanDiets = (dietaryPreferences || []).slice(0, 15).map((s) => String(s).slice(0, 60));

    try {
      await updateDoc(doc(db, "users", user.uid), {
        favoriteCuisines: cleanCuisines,
        dietaryPreferences: cleanDiets,
        updatedAt: serverTimestamp(),
      });
      return await loadProfile(user.uid);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async function signOut() {
    await firebaseSignOut(auth);
    setUser(null);
    setProfile(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        signInWithGoogle,
        updateUserPreferences,
        refreshProfile: () => (user ? loadProfile(user.uid) : null),
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
