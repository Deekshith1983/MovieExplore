import { Link } from "react-router";

import useMovieStore from "../store/movieStore";
import MovieCard from "../components/MovieCard/MovieCard";

import styles from "./StaticPage.module.css";

function FavouritesPage() {
  const favourites = useMovieStore((state) => state.favourites);
  const removeFavourite = useMovieStore((state) => state.removeFavourite);

  return (
    <main className={styles.page}>
      <section className={styles.heading}>
        <p className={styles.eyebrow}>YOUR COLLECTION</p>
        <h1>Favourite Movies</h1>
        <p>Your personally selected movies.</p>
      </section>

      {favourites.length === 0 ? (
        <div className={styles.message}>
          <h2>No favourite movies yet</h2>
          <p>Explore movies and add them to your favourites.</p>
          <Link to="/">Discover Movies</Link>
        </div>
      ) : (
        <>
          <p>{favourites.length} favourite movies</p>

          <div className={styles.movieGrid}>
            {favourites.map((movie) => (
              <div key={movie.id}>
                <Link to={`/movie/${movie.id}`} className={styles.movieLink}>
                  <MovieCard movie={movie} />
                </Link>

                <button type="button" onClick={() => removeFavourite(movie.id)}>
                  Remove Favourite
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

export default FavouritesPage;
