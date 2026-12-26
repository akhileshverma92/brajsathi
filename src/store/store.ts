import { configureStore } from "@reduxjs/toolkit";
import { appReducer } from "@/store/slices/appSlice";
import { teerthwiseApi } from "@/store/api/teerthwiseApi";

export function makeStore() {
  return configureStore({
    reducer: {
      app: appReducer,
      [teerthwiseApi.reducerPath]: teerthwiseApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(teerthwiseApi.middleware),
  });
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
