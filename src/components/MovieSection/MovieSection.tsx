import { useEffect, useRef, useState } from "react";

import type { MovieResponse } from "../../types/movie";

import { getApiErrorMessage } from "../../services/tmdb";

import MovieCard from "../MovieCard/MovieCard";

import styles from "./MovieSection.module.css";

import { Link } from "react-router";

interface MovieSectionProps {
  title: string;
  subtitle: string;

  fetchMovies: (page: number, signal?: AbortSignal) => Promise<MovieResponse>;
}

function MovieSection({ title, subtitle, fetchMovies }: MovieSectionProps) {
  const [movies, setMovies] = useState<MovieResponse["results"]>([]);

  const [currentPage, setCurrentPage] = useState(1);

  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(true);

  const [loadingMore, setLoadingMore] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  const controllerRef = useRef<AbortController | null>(null);

  // Fetch the first page whenever the component mounts or retries.
  useEffect(() => {
    const controller = new AbortController();

    controllerRef.current = controller;

    async function loadInitialMovies() {
      setLoading(true);
      setError(null);
      setMovies([]);
      setCurrentPage(1);

      try {
        const response = await fetchMovies(1, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        setMovies(response.results);
        setCurrentPage(response.page);
        setTotalPages(response.total_pages);
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }

        setError(getApiErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadInitialMovies();

    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, [fetchMovies, retryCount]);

  // Fetch and append the next page.
  async function handleLoadMore() {
    if (loadingMore || loading || currentPage >= totalPages) {
      return;
    }

    const controller = new AbortController();

    controllerRef.current = controller;

    setLoadingMore(true);
    setError(null);

    try {
      const nextPage = currentPage + 1;

      const response = await fetchMovies(nextPage, controller.signal);

      if (controller.signal.aborted) {
        return;
      }

      setMovies((previousMovies) => {
        // Prevent duplicate movies if the API returns overlapping results.
        const existingIds = new Set(previousMovies.map((movie) => movie.id));

        const newMovies = response.results.filter(
          (movie) => !existingIds.has(movie.id),
        );

        return [...previousMovies, ...newMovies];
      });

      setCurrentPage(response.page);
      setTotalPages(response.total_pages);
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }

      setError(getApiErrorMessage(err));
    } finally {
      if (!controller.signal.aborted) {
        setLoadingMore(false);
      }
    }
  }

  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        {!loading && !error && movies.length > 0 && (
          <span className={styles.count}>{movies.length} movies</span>
        )}
      </div>

      {loading && (
        <div
          className={styles.movieGrid}
          aria-busy="true"
          aria-label={`Loading ${title}`}
        >
          {Array.from({ length: 4 }, (_, index) => (
            <div className={styles.skeleton} key={index}>
              <div className={styles.skeletonPoster} />
              <div className={styles.skeletonLine} />
              <div className={styles.skeletonSmallLine} />
            </div>
          ))}
        </div>
      )}

      {error && movies.length === 0 && !loading && (
        <div className={styles.message} role="alert">
          <h3>Unable to load {title}</h3>
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      {error && movies.length > 0 && (
        <div className={styles.inlineError} role="alert">
          {error}
          <button type="button" onClick={handleLoadMore} disabled={loadingMore}>
            Retry loading more
          </button>
        </div>
      )}

      {!loading && !error && movies.length === 0 && (
        <div className={styles.message}>
          <h3>No movies found</h3>
          <p>There are currently no movies in this section.</p>
        </div>
      )}

      {movies.length > 0 && (
        <div className={styles.movieGrid}>
          {movies.map((movie) => (
            <Link
              key={movie.id}
              to={`/movie/${movie.id}`}
              className={styles.movieLink}
            >
              <MovieCard movie={movie} />
            </Link>
          ))}
        </div>
      )}

      {!loading && movies.length > 0 && currentPage < totalPages && (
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

      {loadingMore && (
        <p className={styles.loadingMessage} role="status">
          Loading more movies...
        </p>
      )}

      {!loading && movies.length > 0 && currentPage >= totalPages && (
        <p className={styles.endMessage}>
          You've reached the end of this collection.
        </p>
      )}
    </section>
  );
}

export default MovieSection;
