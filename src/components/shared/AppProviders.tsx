"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  User,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { auth, googleProvider, getFirebaseAnalytics } from "@/lib/firebase";
import { isAdminEmail } from "@/lib/admin";
import {
  deleteUserItinerary,
  deleteUserSavedItem,
  fetchUserItineraries,
  fetchUserSavedItems,
  upsertUserItinerary,
  upsertUserSavedItem,
} from "@/lib/firestore-data";
import { ItineraryPlan, Language, SavedItem } from "@/types";
import { translations } from "@/data/navigation";
import { PlaceProvider } from "@/components/shared/PlaceProvider";

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (typeof translations)["en"];
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  savedItems: SavedItem[];
  isSaved: (id: string) => boolean;
  toggleSave: (item: Omit<SavedItem, "savedAt">) => void;
  removeSaved: (id: string) => void;
  savedItineraries: ItineraryPlan[];
  saveItinerary: (plan: ItineraryPlan) => void;
  removeItinerary: (id: string) => void;
  isHydrated: boolean;
}

const AppContext = createContext<AppContextValue | null>(null);

const SAVED_ITEMS_KEY = "braj_saarthi_saved_items_v1";
const SAVED_ITINERARIES_KEY = "braj_saarthi_saved_itineraries_v1";
const LANGUAGE_KEY = "braj_saarthi_language_v1";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [savedItineraries, setSavedItineraries] = useState<ItineraryPlan[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  // Hydrate localStorage & Analytics
  useEffect(() => {
    getFirebaseAnalytics();

    try {
      const storedLang = localStorage.getItem(LANGUAGE_KEY);
      if (storedLang === "en" || storedLang === "hi") {
        setLanguageState(storedLang);
      }
      const storedItems = localStorage.getItem(SAVED_ITEMS_KEY);
      if (storedItems) {
        setSavedItems(JSON.parse(storedItems));
      }
      const storedItineraries = localStorage.getItem(SAVED_ITINERARIES_KEY);
      if (storedItineraries) {
        setSavedItineraries(JSON.parse(storedItineraries));
      }
    } catch {
      // Ignore storage errors
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Listen to Firebase Auth state and sync user's Firestore saved data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);

      if (firebaseUser) {
        try {
          const [cloudItems, cloudPlans] = await Promise.all([
            fetchUserSavedItems(firebaseUser.uid),
            fetchUserItineraries(firebaseUser.uid),
          ]);
          if (cloudItems.length > 0) {
            setSavedItems(cloudItems);
            localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(cloudItems));
          }
          if (cloudPlans.length > 0) {
            setSavedItineraries(cloudPlans);
            localStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(cloudPlans));
          }
        } catch {
          // Keep localStorage state if Firestore rules/network prevent read
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const signUpWithEmail = useCallback(
    async (email: string, password: string, displayName: string) => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() });
      }
    },
    []
  );

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem(LANGUAGE_KEY, lang);
    } catch {
      // Ignore
    }
  }, []);

  const isSaved = useCallback(
    (id: string) => savedItems.some((item) => item.id === id),
    [savedItems]
  );

  const toggleSave = useCallback(
    (item: Omit<SavedItem, "savedAt">) => {
      setSavedItems((prev) => {
        const exists = prev.some((i) => i.id === item.id);
        const newItem: SavedItem = { ...item, savedAt: new Date().toISOString() };
        const next = exists
          ? prev.filter((i) => i.id !== item.id)
          : [newItem, ...prev];
        try {
          localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (user) {
          if (exists) {
            deleteUserSavedItem(user.uid, item.id).catch(() => {});
          } else {
            upsertUserSavedItem(user.uid, newItem).catch(() => {});
          }
        }
        return next;
      });
    },
    [user]
  );

  const removeSaved = useCallback(
    (id: string) => {
      setSavedItems((prev) => {
        const next = prev.filter((i) => i.id !== id);
        try {
          localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (user) {
          deleteUserSavedItem(user.uid, id).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const saveItinerary = useCallback(
    (plan: ItineraryPlan) => {
      const normalized: ItineraryPlan = {
        ...plan,
        createdAt: plan.createdAt || new Date().toISOString(),
      };
      setSavedItineraries((prev) => {
        const filtered = prev.filter((p) => p.id !== plan.id);
        const next = [normalized, ...filtered];
        try {
          localStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (user) {
          upsertUserItinerary(user.uid, normalized).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const removeItinerary = useCallback(
    (id: string) => {
      setSavedItineraries((prev) => {
        const next = prev.filter((p) => p.id !== id);
        try {
          localStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (user) {
          deleteUserItinerary(user.uid, id).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t: translations[language],
        user,
        isAdmin: isAdminEmail(user?.email),
        authLoading,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOutUser,
        savedItems,
        isSaved,
        toggleSave,
        removeSaved,
        savedItineraries,
        saveItinerary,
        removeItinerary,
        isHydrated,
      }}
    >
      <PlaceProvider>{children}</PlaceProvider>
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within AppProviders");
  }
  return ctx;
}
