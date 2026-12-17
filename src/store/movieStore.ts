import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { Movie } from "../types/movie";

interface MovieStore {
  favourites: Movie[];
  watchlist: Movie[];
  watched: Movie[];

  addFavourite: (movie: Movie) => void;
  removeFavourite: (movieId: number) => void;
  isFavourite: (movieId: number) => boolean;

  addToWatchlist: (movie: Movie) => void;
  removeFromWatchlist: (movieId: number) => void;
  isInWatchlist: (movieId: number) => boolean;

  markAsWatched: (movie: Movie) => void;
  removeFromWatched: (movieId: number) => void;
  isWatched: (movieId: number) => boolean;
}

const useMovieStore = create<MovieStore>()(
  persist(
    (set, get) => ({
      favourites: [],
      watchlist: [],
      watched: [],

      addFavourite: (movie) => {
        const exists = get().favourites.some((item) => item.id === movie.id);

        if (exists) return;

        set((state) => ({
          favourites: [...state.favourites, movie],
        }));
      },

      removeFavourite: (movieId) => {
        set((state) => ({
          favourites: state.favourites.filter((movie) => movie.id !== movieId),
        }));
      },

      isFavourite: (movieId) => {
        return get().favourites.some((movie) => movie.id === movieId);
      },

      addToWatchlist: (movie) => {
        const exists = get().watchlist.some((item) => item.id === movie.id);

        if (exists) return;

        set((state) => ({
          watchlist: [...state.watchlist, movie],
        }));
      },

      removeFromWatchlist: (movieId) => {
        set((state) => ({
          watchlist: state.watchlist.filter((movie) => movie.id !== movieId),
        }));
      },

      isInWatchlist: (movieId) => {
        return get().watchlist.some((movie) => movie.id === movieId);
      },

      markAsWatched: (movie) => {
        const exists = get().watched.some((item) => item.id === movie.id);

        if (exists) return;

        set((state) => ({
          watched: [...state.watched, movie],
          watchlist: state.watchlist.filter((item) => item.id !== movie.id),
        }));
      },

      removeFromWatched: (movieId) => {
        set((state) => ({
          watched: state.watched.filter((movie) => movie.id !== movieId),
        }));
      },

      isWatched: (movieId) => {
        return get().watched.some((movie) => movie.id === movieId);
      },
    }),
    {
      name: "movie-discovery-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useMovieStore;
