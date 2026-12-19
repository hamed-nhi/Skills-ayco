"use client";

import { useActionState } from "react";
import Link from "next/link";
import { provisionUserAction, type UserActionState } from "@/features/iam-admin/user-actions";
import { AdminButton, AdminField } from "@/shared/ui/admin-ui";
import styles from "../dashboard.module.css";

const initial: UserActionState = {};

export function ProvisionForm({ idempotencyKey }: { idempotencyKey: string }) {
  const [state, submit, pending] = useActionState(provisionUserAction, initial);
  return (
    <form action={submit} className={`${styles.userForm} ${styles.createForm}`} aria-label="Create user">
      <input type="hidden" name="idempotencyKey" value={idempotencyKey} />
      <AdminField label="Email" type="email" name="email" defaultValue={state.email} required maxLength={254} dir="ltr" />
      <AdminField label="Display name" name="displayName" defaultValue={state.displayName} maxLength={256} />
      {state.error && <p role="alert">{state.error}</p>}
      <div className={styles.formActions}>
        <Link className={styles.secondaryLink} href="/dashboard/users">Cancel</Link>
        <AdminButton type="submit" disabled={pending}>{pending ? "Creating…" : "Create user"}</AdminButton>
      </div>
    </form>
  );
}
