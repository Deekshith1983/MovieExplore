import type { Movie } from "../../types/movie";
import useMovieStore from "../../store/movieStore";

import styles from "./MovieActions.module.css";

interface MovieActionsProps {
  movie: Movie;
}

function MovieActions({ movie }: MovieActionsProps) {
  const isFavourite = useMovieStore((state) => state.isFavourite(movie.id));

  const isInWatchlist = useMovieStore((state) => state.isInWatchlist(movie.id));

  const isWatched = useMovieStore((state) => state.isWatched(movie.id));

  const addFavourite = useMovieStore((state) => state.addFavourite);
  const removeFavourite = useMovieStore((state) => state.removeFavourite);

  const addToWatchlist = useMovieStore((state) => state.addToWatchlist);
  const removeFromWatchlist = useMovieStore(
    (state) => state.removeFromWatchlist,
  );

  const markAsWatched = useMovieStore((state) => state.markAsWatched);
  const removeFromWatched = useMovieStore((state) => state.removeFromWatched);

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className={isFavourite ? styles.activeFavourite : styles.button}
        onClick={() =>
          isFavourite ? removeFavourite(movie.id) : addFavourite(movie)
        }
        aria-pressed={isFavourite}
      >
        {isFavourite ? "♥ Remove Favourite" : "♡ Add Favourite"}
      </button>

      {isWatched ? (
        <button
          type="button"
          className={styles.watched}
          onClick={() => removeFromWatched(movie.id)}
          aria-pressed="true"
        >
          ✓ Watched
        </button>
      ) : (
        <>
          <button
            type="button"
            className={styles.button}
            onClick={() =>
              isInWatchlist
                ? removeFromWatchlist(movie.id)
                : addToWatchlist(movie)
            }
            aria-pressed={isInWatchlist}
          >
            {isInWatchlist ? "Remove from Watchlist" : "+ Watchlist"}
          </button>

          <button
            type="button"
            className={styles.button}
            onClick={() => markAsWatched(movie)}
          >
            ✓ Mark as Watched
          </button>
        </>
      )}
    </div>
  );
}

export default MovieActions;
