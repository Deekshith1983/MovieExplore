import axios from "axios";
import axiosInstance from "../api/axiosInstance";
import type {
  CreditsResponse,
  GenreResponse,
  MovieDetails,
  MovieResponse,
  VideosResponse,
} from "../types/movie";

export async function getPopularMovies(
  page: number = 1,
  signal?: AbortSignal,
): Promise<MovieResponse> {
  const response = await axiosInstance.get<MovieResponse>("/movie/popular", {
    params: { page },
    signal,
  });

  return response.data;
}

export async function getTrendingMovies(
  page: number = 1,
  signal?: AbortSignal,
): Promise<MovieResponse> {
  const response = await axiosInstance.get<MovieResponse>(
    "/trending/movie/day",
    { params: { page }, signal },
  );

  return response.data;
}

export async function getTopRatedMovies(
  page: number = 1,
  signal?: AbortSignal,
): Promise<MovieResponse> {
  const response = await axiosInstance.get<MovieResponse>("/movie/top_rated", {
    params: { page },
    signal,
  });

  return response.data;
}

export async function searchMovies(
  query: string,
  page: number = 1,
  signal?: AbortSignal,
): Promise<MovieResponse> {
  const response = await axiosInstance.get<MovieResponse>("/search/movie", {
    params: {
      query,
      page,
      include_adult: false,
    },
    signal,
  });

  return response.data;
}

export async function getMovieGenres(
  signal?: AbortSignal,
): Promise<GenreResponse> {
  const response = await axiosInstance.get<GenreResponse>("/genre/movie/list", {
    signal,
  });

  return response.data;
}

export async function getMovieDetails(
  movieId: number,
  signal?: AbortSignal,
): Promise<MovieDetails> {
  const response = await axiosInstance.get<MovieDetails>(`/movie/${movieId}`, {
    signal,
  });

  return response.data;
}

export async function getMovieCredits(
  movieId: number,
  signal?: AbortSignal,
): Promise<CreditsResponse> {
  const response = await axiosInstance.get<CreditsResponse>(
    `/movie/${movieId}/credits`,
    { signal },
  );

  return response.data;
}

export async function getMovieVideos(
  movieId: number,
  signal?: AbortSignal,
): Promise<VideosResponse> {
  const response = await axiosInstance.get<VideosResponse>(
    `/movie/${movieId}/videos`,
    { signal },
  );

  return response.data;
}

export function getPosterUrl(posterPath: string | null): string | null {
  if (!posterPath) return null;

  return `https://image.tmdb.org/t/p/w500${posterPath}`;
}

export function getBackdropUrl(backdropPath: string | null): string | null {
  if (!backdropPath) return null;

  return `https://image.tmdb.org/t/p/w1280${backdropPath}`;
}

export function getApiErrorMessage(error: unknown): string {
  if (axios.isCancel(error)) {
    return "Request cancelled.";
  }

  if (axios.isAxiosError(error)) {
    const status = error.response?.status;

    if (status === 401) {
      return "Invalid TMDB API key. Check your API configuration.";
    }

    if (status === 429) {
      return "Too many requests. Please wait and try again.";
    }

    if (status && status >= 500) {
      return "TMDB server error. Please try again later.";
    }

    const apiMessage = error.response?.data?.status_message;

    if (apiMessage) return apiMessage;

    if (error.code === "ECONNABORTED") {
      return "The request timed out. Please try again.";
    }

    if (!error.response) {
      return "Network error. Check your internet connection.";
    }
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong while fetching movies.";
}

export interface DiscoverMovieFilters {
  page?: number;
  genreId?: number;
  sortBy?: string;
  minimumRating?: number;
}

export async function discoverMovies(
  filters: DiscoverMovieFilters,
  signal?: AbortSignal,
): Promise<MovieResponse> {
  const response = await axiosInstance.get<MovieResponse>("/discover/movie", {
    params: {
      page: filters.page ?? 1,
      with_genres: filters.genreId || undefined,
      sort_by: filters.sortBy ?? "popularity.desc",
      "vote_average.gte": filters.minimumRating || undefined,
      "vote_count.gte": 100,
      include_adult: false,
    },
    signal,
  });

  return response.data;
}
