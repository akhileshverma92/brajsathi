"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Provider } from "react-redux";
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
import { makeStore, type AppStore } from "@/store/store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  hydrateApp,
  removeItineraryItem,
  removeSavedItem,
  saveItineraryItem,
  setLanguage as setLanguageAction,
  setSavedItems,
  setSavedItineraries,
  toggleSavedItem,
} from "@/store/slices/appSlice";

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
const ACTIVE_PLACE_KEY = "teerthwise_active_place_v1";

function AppStateBridge({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const language = useAppSelector((s) => s.app.language);
  const savedItems = useAppSelector((s) => s.app.savedItems);
  const savedItineraries = useAppSelector((s) => s.app.savedItineraries);
  const isHydrated = useAppSelector((s) => s.app.isHydrated);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Hydrate Redux store from localStorage once on mount
  useEffect(() => {
    getFirebaseAnalytics();
    try {
      const storedLang = localStorage.getItem(LANGUAGE_KEY);
      const storedItems = localStorage.getItem(SAVED_ITEMS_KEY);
      const storedItineraries = localStorage.getItem(SAVED_ITINERARIES_KEY);
      const storedPlace = localStorage.getItem(ACTIVE_PLACE_KEY);
      dispatch(
        hydrateApp({
          language:
            storedLang === "en" || storedLang === "hi" ? storedLang : undefined,
          savedItems: storedItems ? JSON.parse(storedItems) : [],
          savedItineraries: storedItineraries
            ? JSON.parse(storedItineraries)
            : [],
          selectedPlaceSlug: storedPlace?.trim().toLowerCase() || "",
        })
      );
    } catch {
      dispatch(hydrateApp({}));
    }
  }, [dispatch]);

  // Listen to Firebase Auth state and sync user's Firestore saved data into Redux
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
            dispatch(setSavedItems(cloudItems));
            localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(cloudItems));
          }
          if (cloudPlans.length > 0) {
            dispatch(setSavedItineraries(cloudPlans));
            localStorage.setItem(
              SAVED_ITINERARIES_KEY,
              JSON.stringify(cloudPlans)
            );
          }
        } catch {
          // Keep localStorage state if Firestore rules/network prevent read
        }
      }
    });

    return () => unsubscribe();
  }, [dispatch]);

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

  const setLanguage = useCallback(
    (lang: Language) => {
      dispatch(setLanguageAction(lang));
      try {
        localStorage.setItem(LANGUAGE_KEY, lang);
      } catch {
        // Ignore
      }
    },
    [dispatch]
  );

  const isSaved = useCallback(
    (id: string) => savedItems.some((item) => item.id === id),
    [savedItems]
  );

  const toggleSave = useCallback(
    (item: Omit<SavedItem, "savedAt">) => {
      const exists = savedItems.some((i) => i.id === item.id);
      const newItem: SavedItem = { ...item, savedAt: new Date().toISOString() };
      const next = exists
        ? savedItems.filter((i) => i.id !== item.id)
        : [newItem, ...savedItems];
      dispatch(toggleSavedItem(newItem));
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
    },
    [dispatch, savedItems, user]
  );

  const removeSaved = useCallback(
    (id: string) => {
      const next = savedItems.filter((i) => i.id !== id);
      dispatch(removeSavedItem(id));
      try {
        localStorage.setItem(SAVED_ITEMS_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (user) {
        deleteUserSavedItem(user.uid, id).catch(() => {});
      }
    },
    [dispatch, savedItems, user]
  );

  const saveItinerary = useCallback(
    (plan: ItineraryPlan) => {
      const normalized: ItineraryPlan = {
        ...plan,
        createdAt: plan.createdAt || new Date().toISOString(),
      };
      const next = [
        normalized,
        ...savedItineraries.filter((p) => p.id !== plan.id),
      ];
      dispatch(saveItineraryItem(normalized));
      try {
        localStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (user) {
        upsertUserItinerary(user.uid, normalized).catch(() => {});
      }
    },
    [dispatch, savedItineraries, user]
  );

  const removeItinerary = useCallback(
    (id: string) => {
      const next = savedItineraries.filter((p) => p.id !== id);
      dispatch(removeItineraryItem(id));
      try {
        localStorage.setItem(SAVED_ITINERARIES_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      if (user) {
        deleteUserItinerary(user.uid, id).catch(() => {});
      }
    },
    [dispatch, savedItineraries, user]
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

export function AppProviders({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }
  return (
    <Provider store={storeRef.current}>
      <AppStateBridge>{children}</AppStateBridge>
    </Provider>
  );
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used within AppProviders");
  }
  return ctx;
}
