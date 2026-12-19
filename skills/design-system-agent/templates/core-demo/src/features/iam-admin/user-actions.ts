"use server";

import { redirect } from "next/navigation";
import { provisionUser, updateUserLifecycle } from "./api/users.server";
import { isUserId } from "../../shared/api/server-client";

export type UserActionState = { error?: string; email?: string; displayName?: string };

function message(status: string) {
  switch (status) {
    case "unauthenticated": return "Sign in again to continue.";
    case "forbidden": return "You do not have permission to perform this action.";
    case "unconfigured": return "Users management service connection is not configured yet.";
    case "service-auth-rejected": return "Keycloak did not issue a service token. Check client access for user management.";
    case "not-found": return "This user is not available.";
    case "conflict": return "The data has changed or the request is a duplicate. Reload the page.";
    case "invalid": return "The 3i service rejected the submitted information.";
    case "rate-limited": return "Too many requests have been sent. Please try again shortly.";
    default: return "Could not complete the operation. Please try again shortly.";
  }
}

export async function provisionUserAction(_: UserActionState, form: FormData): Promise<UserActionState> {
  const rawEmail = form.get("email");
  const rawName = form.get("displayName");
  const key = form.get("idempotencyKey");
  const email = typeof rawEmail === "string" ? rawEmail.trim() : "";
  const displayName = typeof rawName === "string" ? rawName.trim() : "";
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || displayName.length > 256 ||
      typeof key !== "string" || !isUserId(key)) {
    return { error: "Enter a valid email and a name up to 256 characters.", email: email.slice(0, 254), displayName: displayName.slice(0, 256) };
  }
  const result = await provisionUser(email, displayName || null, key);
  if (result.status === "ok" || result.status === "pending") {
    redirect(`/dashboard/users?result=${result.status === "pending" ? "pending" : "created"}`);
  }
  return { error: message(result.status), email, displayName };
}

export async function lifecycleAction(userId: string, version: number, status: "Enabled" | "Disabled", form: FormData): Promise<void> {
  if (!isUserId(userId)) redirect("/dashboard/users");
  if (!Number.isSafeInteger(version) || version < 1 || (status !== "Enabled" && status !== "Disabled") ||
      form.get("intent") !== status) redirect(`/dashboard/users/${userId}?result=invalid`);
  const result = await updateUserLifecycle(userId, status, version);
  redirect(`/dashboard/users/${userId}?result=${result.status === "ok" ? "updated" : result.status}`);
}
