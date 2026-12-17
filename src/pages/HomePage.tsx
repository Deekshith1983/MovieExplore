import {
  getPopularMovies,
  getTrendingMovies,
  getTopRatedMovies,
} from "../services/tmdb";

import MovieSection from "../components/MovieSection/MovieSection";

import styles from "./StaticPage.module.css";

function HomePage() {
  return (
    <main className={styles.page}>
      <section className={styles.heading}>
        <p className={styles.eyebrow}>MOVIE EXPLORER</p>

        <h1>Discover Your Next Favourite Movie</h1>

        <p>
          Explore popular, trending and top-rated movies from around the world.
        </p>
      </section>

      <MovieSection
        title="Trending Movies"
        subtitle="Movies trending today."
        fetchMovies={getTrendingMovies}
      />

      <MovieSection
        title="Popular Movies"
        subtitle="Discover what's popular right now."
        fetchMovies={getPopularMovies}
      />

      <MovieSection
        title="Top Rated Movies"
        subtitle="Explore the highest-rated movies."
        fetchMovies={getTopRatedMovies}
      />
    </main>
  );
}

export default HomePage;
