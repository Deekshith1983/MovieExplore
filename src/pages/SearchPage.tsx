import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import MovieCard from "../components/MovieCard/MovieCard";

import {
  getApiErrorMessage,
  getMovieGenres,
  searchMovies,
} from "../services/tmdb";

import { Link } from "react-router";

import type { Genre, Movie } from "../types/movie";

import useDebounce from "../hooks/useDebounce";

import styles from "./StaticPage.module.css";

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get("query") ?? "";
  const selectedGenre = searchParams.get("genre") ?? "";

  const [inputValue, setInputValue] = useState(query);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [genres, setGenres] = useState<Genre[]>([]);

  const [loading, setLoading] = useState(false);
  const [genresLoading, setGenresLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);
  const [genreError, setGenreError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  const debouncedQuery = useDebounce(inputValue.trim(), 300);

  // Keep the input synchronized with browser Back/Forward navigation.
  useEffect(() => {
    setInputValue(query);
  }, [query]);

  // Update the URL after the user stops typing.
  useEffect(() => {
    const nextQuery = debouncedQuery;

    if (nextQuery === query) return;

    setSearchParams(
      (previousParams) => {
        const updatedParams = new URLSearchParams(previousParams);

        if (nextQuery) {
          updatedParams.set("query", nextQuery);
        } else {
          updatedParams.delete("query");
        }

        updatedParams.delete("genre");

        return updatedParams;
      },
      { replace: true },
    );
  }, [debouncedQuery, query, setSearchParams]);

  // Fetch available genres once when the page loads.
  useEffect(() => {
    const controller = new AbortController();

    async function loadGenres() {
      setGenresLoading(true);
      setGenreError(null);

      try {
        const response = await getMovieGenres(controller.signal);

        if (controller.signal.aborted) return;

        setGenres(response.genres);
      } catch (err) {
        if (controller.signal.aborted) return;

        setGenreError(getApiErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) {
          setGenresLoading(false);
        }
      }
    }

    void loadGenres();

    return () => {
      controller.abort();
    };
  }, []);

  // Search whenever the URL query changes.
  useEffect(() => {
    const controller = new AbortController();

    async function loadMovies() {
      if (!query.trim()) {
        setMovies([]);
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await searchMovies(query, 1, controller.signal);

        if (controller.signal.aborted) return;

        setMovies(response.results);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(getApiErrorMessage(err));
        setMovies([]);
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
  }, [query, retryCount]);

  function handleGenreChange(value: string) {
    setSearchParams(
      (previousParams) => {
        const updatedParams = new URLSearchParams(previousParams);

        if (value) {
          updatedParams.set("genre", value);
        } else {
          updatedParams.delete("genre");
        }

        return updatedParams;
      },
      { replace: true },
    );
  }

  const filteredMovies = selectedGenre
    ? movies.filter((movie) => movie.genre_ids.includes(Number(selectedGenre)))
    : movies;

  return (
    <main className={styles.page}>
      <section className={styles.heading}>
        <p className={styles.eyebrow}>MOVIE EXPLORER</p>

        <h1>Search Movies</h1>

        <p>Find movies by title and explore them by genre.</p>
      </section>

      <section className={styles.searchControls}>
        <div className={styles.searchInputWrapper}>
          <label htmlFor="movie-search">Search by movie title</label>

          <input
            id="movie-search"
            type="search"
            placeholder="Search movies..."
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
          />
        </div>

        <div className={styles.genreSelectWrapper}>
          <label htmlFor="genre-filter">Filter by genre</label>

          <select
            id="genre-filter"
            value={selectedGenre}
            onChange={(event) => handleGenreChange(event.target.value)}
            disabled={genresLoading}
          >
            <option value="">All Genres</option>

            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {genreError && (
        <p className={styles.inlineNotice} role="alert">
          Unable to load genres: {genreError}
        </p>
      )}

      {!query.trim() && (
        <div className={styles.message}>
          <h2>Start discovering movies</h2>
          <p>Enter a movie title to see search results.</p>
        </div>
      )}

      {loading && (
        <div className={styles.message} role="status" aria-live="polite">
          Searching for movies...
        </div>
      )}

      {error && !loading && (
        <div className={styles.message} role="alert">
          <h2>Unable to search movies</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && query.trim() && filteredMovies.length === 0 && (
        <div className={styles.message}>
          <h2>No movies found</h2>

          <p>
            {selectedGenre
              ? "No movies match this genre. Try selecting another genre."
              : `We couldn't find movies matching "${query}".`}
          </p>
        </div>
      )}

      {!loading && !error && filteredMovies.length > 0 && (
        <>
          <div className={styles.resultsHeader}>
            <h2>Search Results</h2>

            <p>{filteredMovies.length} movies found</p>
          </div>

          <div className={styles.movieGrid}>
            {filteredMovies.map((movie) => (
              <Link
                key={movie.id}
                to={`/movie/${movie.id}`}
                className={styles.movieLink}
              >
                <MovieCard movie={movie} />
              </Link>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default SearchPage;
