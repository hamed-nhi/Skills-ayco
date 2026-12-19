import { listRoles } from "@/features/iam-admin/api/lists.server";
import { RolePermission } from "@/shared/ui/admin-ui";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/shared/ui/admin-table";
import { ListReadState } from "../list-status";
import styles from "../dashboard.module.css";

export const metadata = { title: "Role Management" };

export default async function RolesPage() {
  const result = await listRoles();
  return (
    <>
      <header className={styles.pageTitle}>
        <h1>Role Management</h1>
      </header>
      {result.status !== "ok" ? <ListReadState status={result.status} /> :
        result.rows.length === 0 ? <p className={styles.empty} role="status">No roles have been created yet.</p> :
        <div className={styles.tableFrame} role="region" aria-label="Roles list" tabIndex={0}>
          <Table className={`${styles.table} ${styles.rolesTable}`} aria-label="Roles">
            <TableHeader><TableRow><TableHead scope="col">Role</TableHead><TableHead scope="col">Status</TableHead><TableHead scope="col">Permissions</TableHead></TableRow></TableHeader>
            <TableBody>
              {result.rows.map(row => (
                <TableRow key={row.id}><TableCell>{row.name}</TableCell><TableCell>{row.state}</TableCell><TableCell><span className={styles.permissions}>{row.permissions.length ? Array.from(new Set(row.permissions)).map(permission => <RolePermission key={permission}>{permission}</RolePermission>) : "—"}</span></TableCell></TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      }
    </>
  );
}
