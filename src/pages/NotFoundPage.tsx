import { Link } from "react-router";

import styles from "./StaticPage.module.css";

function NotFoundPage() {
  return (
    <main className={styles.page}>
      <div className={styles.message}>
        <p className={styles.eyebrow}>ERROR 404</p>

        <h1>Page Not Found</h1>

        <p>Sorry, the page you are looking for doesn't exist.</p>

        <Link to="/">Return to Homepage</Link>
      </div>
    </main>
  );
}

export default NotFoundPage;
