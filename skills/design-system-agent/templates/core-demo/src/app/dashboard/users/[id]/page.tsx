import Link from "next/link";
import { getUser } from "@/features/iam-admin/api/users.server";
import { lifecycleAction } from "@/features/iam-admin/user-actions";
import { AdminButton, UserBadge } from "@/shared/ui/admin-ui";
import { userManagementAccess } from "@/shared/api/server-client";
import { ListReadState, ListStatus } from "../../list-status";
import styles from "../../dashboard.module.css";

export const metadata = { title: "User Details" };

export default async function UserPage({ params, searchParams }: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ result?: string }>;
}) {
  const [{ id }, { result }] = await Promise.all([params, searchParams]);
  const record = await getUser(id);
  const canManage = record.status === "ok" && await userManagementAccess() === "allowed";
  return (
    <>
      <header className={styles.pageTitle}>
        <Link className={styles.backLink} href="/dashboard/users">Back to users list</Link>
        <h1>User Details</h1>
      </header>
      {record.status !== "ok" ? <ListReadState status={record.status} users /> :
      <section className={styles.detailPanel} aria-label="User account">
        {result === "pending" && <p role="status">Request accepted and the status change is still in progress.</p>}
        {result === "updated" && <p role="status">User status has been updated.</p>}
        {result === "conflict" && <p role="alert">The user status had changed. Review the latest details and try again.</p>}
        {result === "invalid" && <p role="alert">The status change request was invalid.</p>}
        {(result === "forbidden" || result === "unauthenticated" || result === "unavailable" ||
          result === "unconfigured" || result === "not-found" || result === "rate-limited" ||
          result === "service-auth-rejected") && <ListStatus status={result} users />}
            <dl className={styles.userDetails}>
              <div><dt>Name</dt><dd>{record.user.name || "—"}</dd></div>
              <div><dt>Email</dt><dd><bdi>{record.user.email || "—"}</bdi></dd></div>
              <div><dt>Status</dt><dd><UserBadge enabled={record.user.enabled} /></dd></div>
            </dl>
            {result === "pending" ? <Link href={`/dashboard/users/${record.user.id}`}>Check status again</Link> : canManage && (
              record.user.enabled ? (
                <details>
                  <summary>Disable user</summary>
                  <p>This user&apos;s status in the demo session will be changed to disabled.</p>
                  <form action={lifecycleAction.bind(null, record.user.id, record.user.lifecycleVersion, "Disabled")} className={styles.userForm}>
                    <AdminButton type="submit" name="intent" value="Disabled" appearance="outlined">Confirm disable</AdminButton>
                  </form>
                </details>
              ) : (
                <form action={lifecycleAction.bind(null, record.user.id, record.user.lifecycleVersion, "Enabled")} className={styles.userForm}>
                  <AdminButton type="submit" name="intent" value="Enabled" appearance="outlined">Enable user</AdminButton>
                </form>
              ))}
      </section>}
    </>
  );
}
