import Link from "next/link";
import styles from "./dashboard.module.css";

export const metadata = { title: "Admin Dashboard" };

export default function Dashboard() {
  return (
    <>
      <header className={styles.pageTitle}><h1>Admin Dashboard</h1></header>
      <nav className={styles.overview} aria-label="Management sections">
        <Link className={styles.secondaryLink} href="/dashboard/users">Users</Link>
        <Link className={styles.secondaryLink} href="/dashboard/roles">Roles</Link>
        <Link className={styles.secondaryLink} href="/gallery">Component gallery</Link>
      </nav>
    </>
  );
}
