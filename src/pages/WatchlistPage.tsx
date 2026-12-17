import { Link } from "react-router";

import useMovieStore from "../store/movieStore";
import MovieCard from "../components/MovieCard/MovieCard";

import styles from "./StaticPage.module.css";

function WatchlistPage() {
  const watchlist = useMovieStore((state) => state.watchlist);
  const watched = useMovieStore((state) => state.watched);

  const removeFromWatchlist = useMovieStore(
    (state) => state.removeFromWatchlist,
  );

  const markAsWatched = useMovieStore((state) => state.markAsWatched);

  const removeFromWatched = useMovieStore((state) => state.removeFromWatched);

  return (
    <main className={styles.page}>
      <section className={styles.heading}>
        <p className={styles.eyebrow}>YOUR COLLECTION</p>
        <h1>My Watchlist</h1>
        <p>Keep track of movies you want to watch.</p>
      </section>

      <section>
        <h2>To Watch ({watchlist.length})</h2>

        {watchlist.length === 0 ? (
          <div className={styles.message}>
            <p>Your watchlist is empty.</p>
            <Link to="/">Discover Movies</Link>
          </div>
        ) : (
          <div className={styles.movieGrid}>
            {watchlist.map((movie) => (
              <div key={movie.id}>
                <Link to={`/movie/${movie.id}`} className={styles.movieLink}>
                  <MovieCard movie={movie} />
                </Link>

                <button type="button" onClick={() => markAsWatched(movie)}>
                  Mark as Watched
                </button>

                <button
                  type="button"
                  onClick={() => removeFromWatchlist(movie.id)}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className={styles.watchedSection}>
        <h2>Watched ({watched.length})</h2>

        {watched.length === 0 ? (
          <div className={styles.message}>
            <p>You haven't marked any movies as watched.</p>
          </div>
        ) : (
          <div className={styles.movieGrid}>
            {watched.map((movie) => (
              <div key={movie.id}>
                <Link to={`/movie/${movie.id}`} className={styles.movieLink}>
                  <MovieCard movie={movie} />
                </Link>

                <button
                  type="button"
                  onClick={() => removeFromWatched(movie.id)}
                >
                  Remove from Watched
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default WatchlistPage;
