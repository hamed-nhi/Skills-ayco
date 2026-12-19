import Link from "next/link";
import { requireSession } from "@/shared/auth/index.server";
import { AdminButton } from "@/shared/ui/admin-ui";
import styles from "./page.module.css";

export const dynamic = "force-dynamic";

export default async function Home() {
  const signedIn = (await requireSession()).status === "allowed";
  return (
    <main className={styles.landing}>
      <header className={styles.header}>
        <div className={styles.brand}><span aria-hidden="true" className={styles.mark}>S</span><bdi>Starter Reference Template</bdi></div>
        <Link href="/gallery" className={styles.galleryLink}>Back to design system gallery</Link>
      </header>
      <section className={styles.entry} aria-labelledby="entry-title">
        <div className={styles.intro}>
          <h1 id="entry-title">User and Access Management</h1>
          <p>Starter reference template with demo account and sample data.</p>
        </div>
        <div className={styles.signin}>
          <h2>{signedIn ? "Admin Dashboard" : "Sign in to Admin Panel"}</h2>
          <p>{signedIn ? "Your demo session is active." : "Sign in with the demo account to view the sample pages."}</p>
          <form action={signedIn ? "/dashboard" : "/login/start"} method={signedIn ? "get" : "post"}>
            <AdminButton type="submit">{signedIn ? "Open dashboard" : "Sign in with demo account"}</AdminButton>
          </form>
        </div>
      </section>
    </main>
  );
}
