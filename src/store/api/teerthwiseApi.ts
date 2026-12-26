import { createApi, fakeBaseQuery } from "@reduxjs/toolkit/query/react";
import {
  addLocalPlaceReview as addLocalPlaceReviewFirestore,
  deleteLocalPlaceReview as deleteLocalPlaceReviewFirestore,
  fetchDestinations,
  fetchLocalPlaceReviews,
  fetchLocalPlaces,
  fetchLocalPlacesPage,
  fetchPlaces,
  fetchTemples,
  fetchTemplesPage,
  fetchTravelGuides,
  type PaginatedResult,
} from "@/lib/firestore-data";
import type {
  Destination,
  LocalPlace,
  LocalPlaceReview,
  Place,
  Temple,
  TravelGuide,
} from "@/types";

export interface AddLocalPlaceReviewArgs {
  placeId: string;
  input: {
    authorId: string;
    authorName: string;
    text: string;
    tag?: string;
    rating?: number;
  };
}

function toQueryError(err: unknown) {
  return {
    message: err instanceof Error ? err.message : "Firestore request failed",
  };
}

/**
 * Official RTK Query API layer wrapping Firestore reads/writes.
 * Deduplicates concurrent requests, caches collections across navigations
 * (5 min TTL), and auto-invalidates tags on mutations.
 */
export const teerthwiseApi = createApi({
  reducerPath: "teerthwiseApi",
  baseQuery: fakeBaseQuery<{ message: string }>(),
  keepUnusedDataFor: 300,
  refetchOnReconnect: true,
  tagTypes: [
    "Places",
    "Destinations",
    "Temples",
    "LocalPlaces",
    "TravelGuides",
    "LocalPlaceReviews",
  ],
  endpoints: (builder) => ({
    getPlaces: builder.query<Place[], void>({
      queryFn: async () => {
        try {
          return { data: await fetchPlaces() };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: ["Places"],
    }),

    getDestinations: builder.query<Destination[], void>({
      queryFn: async () => {
        try {
          return { data: await fetchDestinations() };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: ["Destinations"],
    }),

    getTemples: builder.query<Temple[], void>({
      queryFn: async () => {
        try {
          return { data: await fetchTemples() };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: ["Temples"],
    }),

    getTemplesPage: builder.query<
      PaginatedResult<Temple>,
      { pageSize?: number; cursorId?: string | null }
    >({
      queryFn: async (args) => {
        try {
          return { data: await fetchTemplesPage(args) };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: ["Temples"],
    }),

    getLocalPlacesPage: builder.query<
      PaginatedResult<LocalPlace>,
      { pageSize?: number; cursorId?: string | null }
    >({
      queryFn: async (args) => {
        try {
          return { data: await fetchLocalPlacesPage(args) };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: ["LocalPlaces"],
    }),

    getLocalPlaces: builder.query<LocalPlace[], void>({
      queryFn: async () => {
        try {
          return { data: await fetchLocalPlaces() };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: ["LocalPlaces"],
    }),

    getTravelGuides: builder.query<TravelGuide[], void>({
      queryFn: async () => {
        try {
          return { data: await fetchTravelGuides() };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: ["TravelGuides"],
    }),

    getLocalPlaceReviews: builder.query<LocalPlaceReview[], string>({
      queryFn: async (placeId) => {
        try {
          return { data: await fetchLocalPlaceReviews(placeId) };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      providesTags: (_result, _error, placeId) => [
        { type: "LocalPlaceReviews", id: placeId },
      ],
    }),

    addLocalPlaceReview: builder.mutation<LocalPlaceReview, AddLocalPlaceReviewArgs>({
      queryFn: async ({ placeId, input }) => {
        try {
          return { data: await addLocalPlaceReviewFirestore(placeId, input) };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      invalidatesTags: (_result, _error, { placeId }) => [
        { type: "LocalPlaceReviews", id: placeId },
      ],
    }),

    deleteLocalPlaceReview: builder.mutation<
      { ok: true },
      { placeId: string; reviewId: string }
    >({
      queryFn: async ({ placeId, reviewId }) => {
        try {
          await deleteLocalPlaceReviewFirestore(placeId, reviewId);
          return { data: { ok: true } };
        } catch (err) {
          return { error: toQueryError(err) };
        }
      },
      invalidatesTags: (_result, _error, { placeId }) => [
        { type: "LocalPlaceReviews", id: placeId },
      ],
    }),
  }),
});

export const {
  useGetPlacesQuery,
  useGetDestinationsQuery,
  useGetTemplesQuery,
  useGetTemplesPageQuery,
  useLazyGetTemplesPageQuery,
  useGetLocalPlacesQuery,
  useGetLocalPlacesPageQuery,
  useLazyGetLocalPlacesPageQuery,
  useGetTravelGuidesQuery,
  useGetLocalPlaceReviewsQuery,
  useAddLocalPlaceReviewMutation,
  useDeleteLocalPlaceReviewMutation,
} = teerthwiseApi;
