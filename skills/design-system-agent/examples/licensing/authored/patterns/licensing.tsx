"use client";

import { useState } from "react";
import { Badge, Button, Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/design-system";
import styles from "./licensing.module.css";

export type PatternState = "default" | "loading" | "empty" | "error";
export type LicensingRow = { id: string; title: string; pending: boolean };
type Props = { rows: LicensingRow[]; state: PatternState };

function Feedback({ state }: { state: Exclude<PatternState, "default"> }) {
  const messages = { loading: "Loading requests…", empty: "No requests to display.", error: "Failed to load requests." };
  return <p role={state === "error" ? "alert" : "status"}>{messages[state]}</p>;
}

export function QueueTable({ rows, state }: Props) {
  const [pendingOnly, setPendingOnly] = useState(false);
  if (state !== "default") return <Feedback state={state} />;
  const visible = rows.filter((row) => !pendingOnly || row.pending);
  return <div className={styles.stack}>
    <Button aria-pressed={pendingOnly} onClick={() => setPendingOnly(!pendingOnly)}>Pending Review Only</Button>
    {visible.length ? <Table><TableHeader><TableRow><TableHead>Request</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
      <TableBody>{visible.map((row) => <TableRow key={row.id}><TableCell>{row.title}</TableCell>
        <TableCell><Badge type={row.pending ? "warning" : "success"}>{row.pending ? "Pending Review" : "Reviewed"}</Badge></TableCell>
      </TableRow>)}</TableBody></Table> : <Feedback state="empty" />}
  </div>;
}

export function BulkReferral({ rows, state, onRefer }: Props & { onRefer: (ids: string[]) => string[] }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  if (state !== "default") return <Feedback state={state} />;
  return <div className={styles.stack}>
    {rows.map(({ id, title }) => <label key={id} className={styles.select}>
      <Checkbox checked={selected.includes(id)} onChange={(event) => {
        setSelected(event.target.checked ? [...selected, id] : selected.filter((item) => item !== id));
      }} />
      {title}
    </label>)}
    <Button disabled={!selected.length} onClick={() => {
      const failed = onRefer(selected);
      setMessage(`Assigned: ${selected.length - failed.length}, Failed: ${failed.length}`);
      setSelected(failed);
    }}>Assign Selected</Button>
    {message && <p role="status">{message}</p>}
  </div>;
}
