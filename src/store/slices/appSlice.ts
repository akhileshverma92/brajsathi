import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ItineraryPlan, Language, SavedItem } from "@/types";

export interface AppState {
  language: Language;
  savedItems: SavedItem[];
  savedItineraries: ItineraryPlan[];
  isHydrated: boolean;
  selectedPlaceSlug: string;
  selectionChecked: boolean;
}

const initialState: AppState = {
  language: "en",
  savedItems: [],
  savedItineraries: [],
  isHydrated: false,
  selectedPlaceSlug: "",
  selectionChecked: false,
};

export const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    hydrateApp(
      state,
      action: PayloadAction<{
        language?: Language;
        savedItems?: SavedItem[];
        savedItineraries?: ItineraryPlan[];
        selectedPlaceSlug?: string;
      }>
    ) {
      if (action.payload.language === "en" || action.payload.language === "hi") {
        state.language = action.payload.language;
      }
      if (Array.isArray(action.payload.savedItems)) {
        state.savedItems = action.payload.savedItems;
      }
      if (Array.isArray(action.payload.savedItineraries)) {
        state.savedItineraries = action.payload.savedItineraries;
      }
      if (typeof action.payload.selectedPlaceSlug === "string") {
        state.selectedPlaceSlug = action.payload.selectedPlaceSlug;
      }
      state.isHydrated = true;
      state.selectionChecked = true;
    },
    setLanguage(state, action: PayloadAction<Language>) {
      state.language = action.payload;
    },
    setSavedItems(state, action: PayloadAction<SavedItem[]>) {
      state.savedItems = action.payload;
    },
    toggleSavedItem(state, action: PayloadAction<SavedItem>) {
      const exists = state.savedItems.some((i) => i.id === action.payload.id);
      state.savedItems = exists
        ? state.savedItems.filter((i) => i.id !== action.payload.id)
        : [action.payload, ...state.savedItems];
    },
    removeSavedItem(state, action: PayloadAction<string>) {
      state.savedItems = state.savedItems.filter((i) => i.id !== action.payload);
    },
    setSavedItineraries(state, action: PayloadAction<ItineraryPlan[]>) {
      state.savedItineraries = action.payload;
    },
    saveItineraryItem(state, action: PayloadAction<ItineraryPlan>) {
      state.savedItineraries = [
        action.payload,
        ...state.savedItineraries.filter((p) => p.id !== action.payload.id),
      ];
    },
    removeItineraryItem(state, action: PayloadAction<string>) {
      state.savedItineraries = state.savedItineraries.filter(
        (p) => p.id !== action.payload
      );
    },
    setSelectedPlaceSlug(state, action: PayloadAction<string>) {
      state.selectedPlaceSlug = action.payload.trim().toLowerCase();
    },
    setSelectionChecked(state, action: PayloadAction<boolean>) {
      state.selectionChecked = action.payload;
    },
  },
});

export const {
  hydrateApp,
  setLanguage,
  setSavedItems,
  toggleSavedItem,
  removeSavedItem,
  setSavedItineraries,
  saveItineraryItem,
  removeItineraryItem,
  setSelectedPlaceSlug,
  setSelectionChecked,
} = appSlice.actions;

export const appReducer = appSlice.reducer;
