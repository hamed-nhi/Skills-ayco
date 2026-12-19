import Link from "next/link";
import type { AdminFailure } from "@/shared/api/server-client";
import { RetryButton } from "./retry-button";
import styles from "./dashboard.module.css";

export function ListStatus({ status, users = false }: { status: AdminFailure["status"]; users?: boolean }) {
  if (status === "unconfigured") {
    if (users) return <div><strong>Users service connection is not configured</strong><p>Ask your system administrator to check the connection.</p></div>;
    return <div><strong>Roles service connection is not configured</strong><p>Once configured, roles will be displayed on this page.</p></div>;
  }
  if (status === "unauthenticated") {
    return <p>The management service rejected the session. <Link href="/login/start">Sign in again</Link></p>;
  }
  if (status === "service-auth-rejected") {
    return <p>Could not connect to the users service. Ask your system administrator to check service access.</p>;
  }
  if (status === "forbidden") return <p>You do not have permission to view this list.</p>;
  if (status === "not-found") return <p>The requested record is not available.</p>;
  if (status === "invalid") return <p>The 3i service rejected the request.</p>;
  if (status === "rate-limited") return <p>Too many requests have been sent. Please try again shortly.</p>;
  return <p>Could not load the list. Please try again shortly.</p>;
}

export function ListReadState({ status, users }: { status: AdminFailure["status"]; users?: boolean }) {
  return (
    <div className={styles.empty}>
      <ListStatus status={status} users={users} />
      {(status === "unavailable" || status === "rate-limited") && <RetryButton />}
    </div>
  );
}
