import type { Movie } from "../../types/movie";

import { getPosterUrl } from "../../services/tmdb";

import styles from "./MovieCard.module.css";

interface MovieCardProps {
  movie: Movie;
}

function MovieCard({ movie }: MovieCardProps) {
  const posterUrl = getPosterUrl(movie.poster_path);

  const releaseYear = movie.release_date
    ? new Date(`${movie.release_date}T00:00:00`).getFullYear()
    : "Year unavailable";

  return (
    <article className={styles.card}>
      <div className={styles.posterWrapper}>
        {posterUrl ? (
          <img
            src={posterUrl}
            alt={`${movie.title} movie poster`}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className={styles.noPoster}>Poster unavailable</div>
        )}

        <span className={styles.rating}>★ {movie.vote_average.toFixed(1)}</span>
      </div>

      <div className={styles.info}>
        <h3 title={movie.title}>{movie.title}</h3>

        <p>{releaseYear}</p>
      </div>
    </article>
  );
}

export default MovieCard;
