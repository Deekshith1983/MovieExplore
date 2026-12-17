import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";

import {
  getApiErrorMessage,
  getBackdropUrl,
  getMovieCredits,
  getMovieDetails,
  getMovieVideos,
  getPosterUrl,
} from "../services/tmdb";

import type {
  CastMember,
  CrewMember,
  MovieDetails,
  MovieVideo,
} from "../types/movie";

import styles from "./MovieDetailsPage.module.css";

import MovieActions from "../components/MovieActions/MovieActions";

interface MoviePageData {
  details: MovieDetails;
  cast: CastMember[];
  crew: CrewMember[];
  videos: MovieVideo[];
}

function MovieDetailsPage() {
  const { movieId } = useParams<{ movieId: string }>();

  const [movieData, setMovieData] = useState<MoviePageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const numericMovieId = Number(movieId);

  useEffect(() => {
    const controller = new AbortController();

    async function loadMovieData() {
      if (
        !movieId ||
        !Number.isInteger(numericMovieId) ||
        numericMovieId <= 0
      ) {
        setError("Invalid movie ID.");
        setMovieData(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);
      setMovieData(null);

      try {
        const [details, credits, videos] = await Promise.all([
          getMovieDetails(numericMovieId, controller.signal),
          getMovieCredits(numericMovieId, controller.signal),
          getMovieVideos(numericMovieId, controller.signal),
        ]);

        if (controller.signal.aborted) return;

        setMovieData({
          details,
          cast: credits.cast,
          crew: credits.crew,
          videos: videos.results,
        });
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(getApiErrorMessage(err));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadMovieData();

    return () => {
      controller.abort();
    };
  }, [movieId, numericMovieId, retryCount]);

  const trailer = useMemo(() => {
    if (!movieData) return null;

    const youtubeVideos = movieData.videos.filter(
      (video) => video.site === "YouTube",
    );

    return (
      youtubeVideos.find(
        (video) => video.type === "Trailer" && video.official,
      ) ??
      youtubeVideos.find((video) => video.type === "Trailer") ??
      youtubeVideos.find((video) => video.type === "Teaser") ??
      null
    );
  }, [movieData]);

  const director = movieData?.crew.find(
    (member: CrewMember) => member.job === "Director",
  );

  if (loading) {
    return (
      <main className={styles.page}>
        <div className={styles.loading} role="status">
          Loading movie details...
        </div>
      </main>
    );
  }

  if (error || !movieData) {
    return (
      <main className={styles.page}>
        <div className={styles.error} role="alert">
          <h1>Unable to load movie</h1>
          <p>{error ?? "Movie information is unavailable."}</p>

          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Try Again
          </button>

          <Link to="/">Back to Home</Link>
        </div>
      </main>
    );
  }

  const { details, cast } = movieData;

  const backdropUrl = getBackdropUrl(details.backdrop_path);
  const posterUrl = getPosterUrl(details.poster_path);

  const releaseYear = details.release_date
    ? details.release_date.slice(0, 4)
    : "Release date unavailable";

  const runtime = details.runtime
    ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`
    : "Runtime unavailable";

  const rating = details.vote_average.toFixed(1);

  return (
    <main className={styles.page}>
      <section
        className={styles.hero}
        style={
          backdropUrl ? { backgroundImage: `url(${backdropUrl})` } : undefined
        }
      >
        <div className={styles.heroOverlay}>
          <div className={styles.heroContent}>
            <Link to="/" className={styles.backLink}>
              ← Back to Home
            </Link>

            <div className={styles.movieInformation}>
              <div className={styles.posterWrapper}>
                {posterUrl ? (
                  <img
                    src={posterUrl}
                    alt={`${details.title} poster`}
                    className={styles.poster}
                  />
                ) : (
                  <div className={styles.posterPlaceholder}>
                    No Poster Available
                  </div>
                )}
              </div>

              <div className={styles.movieText}>
                <p className={styles.eyebrow}>MOVIE DETAILS</p>

                <h1>{details.title}</h1>

                {details.tagline && (
                  <p className={styles.tagline}>"{details.tagline}"</p>
                )}

                <div className={styles.metadata}>
                  <span>{releaseYear}</span>
                  <span>{runtime}</span>
                  <span>★ {rating}/10</span>
                </div>

                <div className={styles.genres}>
                  {details.genres.map((genre) => (
                    <span key={genre.id} className={styles.genre}>
                      {genre.name}
                    </span>
                  ))}
                </div>

                <div className={styles.overview}>
                  <h2>Overview</h2>
                  <p>{details.overview || "No overview available."}</p>
                </div>
                <MovieActions movie={details} />

                {director && (
                  <p className={styles.director}>
                    Director: <strong>{director.name}</strong>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className={styles.content}>
        <section className={styles.section}>
          <h2>Top Cast</h2>

          {cast.length === 0 ? (
            <p className={styles.muted}>Cast information unavailable.</p>
          ) : (
            <div className={styles.castGrid}>
              {cast.slice(0, 12).map((person) => {
                const profileUrl = person.profile_path
                  ? `https://image.tmdb.org/t/p/w185${person.profile_path}`
                  : null;

                return (
                  <article className={styles.castCard} key={person.id}>
                    {profileUrl ? (
                      <img
                        src={profileUrl}
                        alt={person.name}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className={styles.castPlaceholder}>No Image</div>
                    )}

                    <div className={styles.castInformation}>
                      <h3>{person.name}</h3>
                      <p>{person.character || "Character unavailable"}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.section}>
          <h2>Official Trailer</h2>

          {trailer ? (
            <div className={styles.trailerWrapper}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
                title={`${details.title} official trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : (
            <p className={styles.muted}>
              No YouTube trailer is currently available for this movie.
            </p>
          )}
        </section>

        <section className={styles.section}>
          <h2>Additional Information</h2>

          <div className={styles.additionalInformation}>
            <div>
              <span>Original Title</span>
              <strong>{details.original_title}</strong>
            </div>

            <div>
              <span>Original Language</span>
              <strong>{details.original_language.toUpperCase()}</strong>
            </div>

            <div>
              <span>Status</span>
              <strong>{details.status || "Unavailable"}</strong>
            </div>

            <div>
              <span>Production Companies</span>
              <strong>
                {details.production_companies.length > 0
                  ? details.production_companies
                      .map((company) => company.name)
                      .join(", ")
                  : "Unavailable"}
              </strong>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default MovieDetailsPage;
