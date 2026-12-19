import { redirect } from "next/navigation";
import { requirePermission } from "@/shared/auth/index.server";
import { demoAdminScope } from "@/shared/auth/iam.server";
import { CoreShell } from "./core-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if ((await requirePermission(demoAdminScope)).status !== "allowed") redirect("/starter");
  return <CoreShell>{children}</CoreShell>;
}
