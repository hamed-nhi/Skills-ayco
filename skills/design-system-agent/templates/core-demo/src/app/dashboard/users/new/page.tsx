import { randomUUID } from "node:crypto";
import Link from "next/link";
import { userManagementAccess } from "@/shared/api/server-client";
import { ListReadState } from "../../list-status";
import { ProvisionForm } from "../user-forms";
import styles from "../../dashboard.module.css";

export const metadata = { title: "Create User" };

export default async function NewUserPage() {
  const access = await userManagementAccess();
  return (
    <>
      <header className={styles.pageTitle}>
        <Link className={styles.backLink} href="/dashboard/users">Back to users list</Link>
        <h1>Create User</h1>
        <p>Enter the user&apos;s email to create an account in 3i.</p>
      </header>
      {access === "allowed" ? <ProvisionForm idempotencyKey={randomUUID()} /> : <ListReadState status={access} users />}
    </>
  );
}
