import { Outlet } from "react-router";

import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

import styles from "./MainLayout.module.css";

function MainLayout() {
  return (
    <div className={styles.layout}>
      <Navbar />

      <div className={styles.content}>
        <Outlet />
      </div>

      <Footer />
    </div>
  );
}

export default MainLayout;
