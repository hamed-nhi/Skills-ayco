import identity from "../identity.json";
import Link from "next/link";
import { logoutToken } from "@/shared/auth/iam.server";
import { AdminAvatar, AdminNav } from "@/shared/ui/admin-ui";
import { MobileNav } from "./mobile-nav";
import styles from "./dashboard.module.css";

export async function CoreShell({ children }: Readonly<{ children: React.ReactNode }>) {
  const csrf = await logoutToken();
  const navigation = [
    { href: "/dashboard", label: "Overview" },
    { href: "/dashboard/users", label: "Users" },
    { href: "/dashboard/roles", label: "Roles" },
    { href: "/gallery", label: "Component gallery" },
  ];
  return (
    <div className={styles.shell}>
      <a className={styles.skip} href="#dashboard-content">Skip to content</a>
      <aside className={styles.sidebar}>
        <Link href="/dashboard" className={styles.brand}>
          <span aria-hidden="true" className={styles.brandMark}>A</span>
          <span>Admin Panel</span>
        </Link>
        <AdminNav className={styles.nav} items={navigation} />
      </aside>
      <div className={styles.main}>
        <header className={styles.header}>
          <MobileNav><AdminNav className={styles.nav} items={navigation} /></MobileNav>
          <div className={styles.headerAccount}>
            <AdminAvatar />
            <span>{identity.displayName}</span>
            {!csrf && <Link href="/starter">Sign in</Link>}
            {csrf && <Link className={styles.secondaryLink} href="/signout">Sign out</Link>}
          </div>
        </header>
        <main className={styles.content} id="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
