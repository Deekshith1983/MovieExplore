import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";

import MovieCard from "../components/MovieCard/MovieCard";

import {
  discoverMovies,
  getApiErrorMessage,
  getMovieGenres,
} from "../services/tmdb";

import type { Genre, Movie, MovieResponse } from "../types/movie";

import styles from "./StaticPage.module.css";

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Most Popular" },
  { value: "vote_average.desc", label: "Highest Rated" },
  { value: "primary_release_date.desc", label: "Newest Releases" },
  { value: "primary_release_date.asc", label: "Oldest Releases" },
];

function DiscoverPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const genreId = searchParams.get("genre") ?? "";
  const sortBy = searchParams.get("sort") ?? "popularity.desc";
  const minimumRating = searchParams.get("rating") ?? "0";

  const [genres, setGenres] = useState<Genre[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [loadMoreError, setLoadMoreError] = useState<string | null>(null);
  const [genreError, setGenreError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  // Keeps track of the active Load More request.
  const loadMoreController = useRef<AbortController | null>(null);

  // Load available genres.
  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      try {
        const response = await getMovieGenres(controller.signal);

        if (!controller.signal.aborted) {
          setGenres(response.genres);
          setGenreError(null);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setGenreError(getApiErrorMessage(err));
        }
      }
    }

    void loadGenres();

    return () => {
      controller.abort();
    };
  }, []);

  // Load movies whenever a filter changes.
  useEffect(() => {
    const controller = new AbortController();

    // Cancel any Load More request using the previous filters.
    loadMoreController.current?.abort();
    loadMoreController.current = null;

    setLoading(true);
    setLoadingMore(false);
    setLoadMoreError(null);
    setError(null);
    setMovies([]);
    setPage(1);
    setTotalPages(1);

    async function loadMovies() {
      try {
        const response: MovieResponse = await discoverMovies(
          {
            page: 1,
            genreId: genreId ? Number(genreId) : undefined,
            sortBy,
            minimumRating: Number(minimumRating) || undefined,
          },
          controller.signal,
        );

        if (controller.signal.aborted) return;

        setMovies(response.results);
        setPage(response.page);
        setTotalPages(response.total_pages);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(getApiErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMovies();

    return () => {
      controller.abort();
    };
  }, [genreId, sortBy, minimumRating, retryCount]);

  // Update the URL when a filter changes.
  function updateFilter(key: string, value: string) {
    setSearchParams(
      (previousParams) => {
        const updatedParams = new URLSearchParams(previousParams);

        if (value) {
          updatedParams.set(key, value);
        } else {
          updatedParams.delete(key);
        }

        return updatedParams;
      },
      { replace: true },
    );
  }

  async function handleLoadMore() {
    // Prevent multiple simultaneous requests.
    if (loading || loadMoreController.current || page >= totalPages) {
      return;
    }

    const controller = new AbortController();

    loadMoreController.current = controller;

    setLoadingMore(true);
    setLoadMoreError(null);

    try {
      const nextPage = page + 1;

      const response = await discoverMovies(
        {
          page: nextPage,
          genreId: genreId ? Number(genreId) : undefined,
          sortBy,
          minimumRating: Number(minimumRating) || undefined,
        },
        controller.signal,
      );

      // Ignore results from an outdated or cancelled request.
      if (
        controller.signal.aborted ||
        loadMoreController.current !== controller
      ) {
        return;
      }

      setMovies((previousMovies) => {
        const existingIds = new Set(previousMovies.map((movie) => movie.id));

        const newMovies = response.results.filter(
          (movie) => !existingIds.has(movie.id),
        );

        return [...previousMovies, ...newMovies];
      });

      setPage(response.page);
      setTotalPages(response.total_pages);
    } catch (err) {
      if (
        !controller.signal.aborted &&
        loadMoreController.current === controller
      ) {
        setLoadMoreError(getApiErrorMessage(err));
      }
    } finally {
      if (loadMoreController.current === controller) {
        loadMoreController.current = null;
        setLoadingMore(false);
      }
    }
  }

  return (
    <main className={styles.page}>
      <section className={styles.heading}>
        <p className={styles.eyebrow}>MOVIE EXPLORER</p>

        <h1>Discover Movies</h1>

        <p>Explore movies using genres, ratings, and sorting options.</p>
      </section>

      <section
        className={styles.discoverFilters}
        aria-label="Movie discovery filters"
      >
        <div>
          <label htmlFor="discover-genre">Genre</label>

          <select
            id="discover-genre"
            value={genreId}
            onChange={(event) => updateFilter("genre", event.target.value)}
          >
            <option value="">All Genres</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="discover-sort">Sort By</label>

          <select
            id="discover-sort"
            value={sortBy}
            onChange={(event) => updateFilter("sort", event.target.value)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="discover-rating">
            Minimum Rating: {minimumRating || "0"}
          </label>

          <select
            id="discover-rating"
            value={minimumRating}
            onChange={(event) => updateFilter("rating", event.target.value)}
          >
            <option value="0">Any Rating</option>
            <option value="5">5+</option>
            <option value="6">6+</option>
            <option value="7">7+</option>
            <option value="8">8+</option>
            <option value="9">9+</option>
          </select>
        </div>
      </section>

      {genreError && (
        <p className={styles.inlineNotice} role="alert">
          Unable to load genres: {genreError}
        </p>
      )}

      <div className={styles.resultsHeader}>
        <h2>Discover Results</h2>

        {!loading && !error && (
          <p aria-live="polite">{movies.length} movies loaded</p>
        )}
      </div>

      {loading && (
        <div className={styles.message} role="status" aria-live="polite">
          Loading movies...
        </div>
      )}

      {error && !loading && (
        <div className={styles.message} role="alert">
          <h2>Unable to load movies</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && movies.length === 0 && (
        <div className={styles.message}>
          <h2>No movies found</h2>
          <p>Try changing your filters.</p>
        </div>
      )}

      {movies.length > 0 && (
        <div
          className={styles.movieGrid}
          aria-label="Movie results"
          aria-busy={loadingMore}
        >
          {movies.map((movie) => (
            <Link
              key={movie.id}
              to={`/movie/${movie.id}`}
              className={styles.movieLink}
              aria-label={`View details for ${movie.title}`}
            >
              <MovieCard movie={movie} />
            </Link>
          ))}
        </div>
      )}

      {loadingMore && (
        <p className={styles.loadingMessage} role="status" aria-live="polite">
          Loading more movies...
        </p>
      )}

      {loadMoreError && (
        <div className={styles.message} role="alert">
          <p>Unable to load more movies: {loadMoreError}</p>

          <button type="button" onClick={handleLoadMore} disabled={loadingMore}>
            Retry Load More
          </button>
        </div>
      )}

      {!loading && !error && page < totalPages && (
        <div className={styles.loadMoreWrapper}>
          <button
            type="button"
            className={styles.loadMoreButton}
            onClick={handleLoadMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading..." : "Load More"}
          </button>
        </div>
      )}

      {!loading && !error && movies.length > 0 && page >= totalPages && (
        <p className={styles.endMessage} role="status">
          You've reached the end of these results.
        </p>
      )}
    </main>
  );
}

export default DiscoverPage;
