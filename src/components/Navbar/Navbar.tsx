import { NavLink } from "react-router";

import { useTheme } from "../../context/ThemeContext";

import styles from "./Navbar.module.css";

import useMovieStore from "../../store/movieStore";

function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const favouriteCount = useMovieStore((state) => state.favourites.length);

  const watchlistCount = useMovieStore((state) => state.watchlist.length);

  return (
    <header className={styles.header}>
      <div className={styles.container}>
        <NavLink to="/" className={styles.logo}>
          Movie<span>Explorer</span>
        </NavLink>

        <nav className={styles.navigation} aria-label="Main navigation">
          <NavLink
            to="/discover"
            end
            className={({ isActive }) =>
              isActive ? styles.activeLink : styles.link
            }
          >
            Discover
          </NavLink>

          <NavLink
            to="/search"
            className={({ isActive }) =>
              isActive ? styles.activeLink : styles.link
            }
          >
            Search
          </NavLink>

          <NavLink
            to="/favourites"
            className={({ isActive }) =>
              isActive ? styles.activeLink : styles.link
            }
          >
            Favourites ({favouriteCount})
          </NavLink>

          <NavLink
            to="/watchlist"
            className={({ isActive }) =>
              isActive ? styles.activeLink : styles.link
            }
          >
            Watchlist ({watchlistCount})
          </NavLink>
        </nav>

        <button
          type="button"
          className={styles.themeButton}
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          title="Toggle theme"
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>
      </div>
    </header>
  );
}

export default Navbar;
