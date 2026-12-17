import styles from "./Footer.module.css";

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <p>MovieExplorer — Discover your next favourite movie.</p>

        <p className={styles.disclaimer}>
          This product uses the TMDB API but is not endorsed or certified by
          TMDB.
        </p>

        <p className={styles.copyright}>
          © {new Date().getFullYear()} MovieExplorer
        </p>
      </div>
    </footer>
  );
}

export default Footer;
