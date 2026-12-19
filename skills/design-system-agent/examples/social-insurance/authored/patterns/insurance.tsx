"use client";

import { useState } from "react";
import { Badge, Button, Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/design-system";
import styles from "./insurance.module.css";

export type InsuranceState = "default" | "loading" | "empty" | "error";
type ResultProps = { state: InsuranceState; onRetry?: () => void };
export type HistoryRow = { id: string; year: number; month: string; employer: string; days: number; needsReview: boolean };
export type TimelineStep = { id: string; title: string; date?: string; description: string; status: "done" | "current" | "next" };
export type DocumentItem = { id: string; title: string; description: string; required: boolean };

const formatNumber = new Intl.NumberFormat("en-US", { useGrouping: false });

function Feedback({ state, subject, onRetry }: { state: Exclude<InsuranceState, "default">; subject: string; onRetry?: () => void }) {
  const message = {
    loading: `Loading ${subject}…`,
    empty: `No ${subject} found.`,
    error: `Failed to load ${subject}.`,
  }[state];
  return (
    <div className={styles.feedback} aria-busy={state === "loading" || undefined}>
      <p role={state === "error" ? "alert" : "status"}>{message}</p>
      {state === "error" && onRetry && <Button appearance="outlined" onClick={onRetry}>Retry</Button>}
    </div>
  );
}

export function InsuranceHistory({ rows, years, state, onRetry }: ResultProps & { rows: HistoryRow[]; years: number[] }) {
  const [selectedYear, setSelectedYear] = useState<number>();
  const [reviewOnly, setReviewOnly] = useState(false);
  if (state !== "default") return <Feedback state={state} subject="insurance history" onRetry={onRetry} />;
  if (!years.length) return <Feedback state="empty" subject="insurance history" />;
  const year = selectedYear !== undefined && years.includes(selectedYear) ? selectedYear : years[0];
  const visible = rows.filter((row) => row.year === year && (!reviewOnly || row.needsReview));

  return (
    <div className={styles.stack}>
      <div className={styles.toolbar}>
        <label className={styles.filter}>
          <strong>Contribution Year</strong>
          <select value={year} onChange={(event) => setSelectedYear(Number(event.target.value))}>
            {years.map((value) => <option key={value} value={value}>{formatNumber.format(value)}</option>)}
          </select>
        </label>
        <label className={styles.inline}>
          <Checkbox checked={reviewOnly} onChange={(event) => setReviewOnly(event.target.checked)} />
          Needs Review Only
        </label>
        <span role="status">{formatNumber.format(visible.length)} month(s) shown</span>
      </div>
      {visible.length ? (
        <div className={styles.table} tabIndex={0} role="region" aria-label="Insurance history table">
          <Table>
            <TableHeader><TableRow><TableHead>Month</TableHead><TableHead>Employer</TableHead><TableHead>Insured Days</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
            <TableBody>{visible.map((row) => (
              <TableRow key={row.id}>
                <TableCell>{row.month}</TableCell><TableCell>{row.employer}</TableCell>
                <TableCell>{formatNumber.format(row.days)}</TableCell>
                <TableCell><Badge type={row.needsReview ? "warning" : "success"} priority="secondary">{row.needsReview ? "Needs Review" : "Recorded"}</Badge></TableCell>
              </TableRow>
            ))}</TableBody>
          </Table>
        </div>
      ) : <p className={styles.feedback}>No records found for this filter.</p>}
    </div>
  );
}

const progress = {
  done: { label: "Completed", type: "success" },
  current: { label: "Current Step", type: "primary" },
  next: { label: "Pending", type: "inverse" },
} as const;

export function ClaimTimeline({ steps, state, onRetry }: ResultProps & { steps: TimelineStep[] }) {
  if (state !== "default") return <Feedback state={state} subject="claim steps" onRetry={onRetry} />;
  if (!steps.length) return <Feedback state="empty" subject="claim steps" />;

  return (
    <ol className={styles.timeline}>
      {steps.map(({ id, title, status, date, description }) => (
        <li key={id} aria-current={status === "current" ? "step" : undefined}>
          <details open={status === "current" || undefined}>
            <summary><strong>{title}</strong> <Badge type={progress[status].type} priority="secondary">{progress[status].label}</Badge></summary>
            <div className={styles.details}>
              {date && <span className={styles.note}>{date}</span>}
              <p>{description}</p>
            </div>
          </details>
        </li>
      ))}
    </ol>
  );
}

export function DocumentReadiness({ items, state, onRetry, onPreview }: ResultProps & {
  items: DocumentItem[];
  onPreview: (ids: string[]) => string;
}) {
  const [checked, setChecked] = useState<string[]>([]);
  const [result, setResult] = useState("");
  if (state !== "default") return <Feedback state={state} subject="document checklist" onRetry={onRetry} />;
  if (!items.length) return <Feedback state="empty" subject="document checklist" />;
  const required = items.filter((item) => item.required);
  const completed = required.filter(({ id }) => checked.includes(id)).length;

  return (
    <fieldset className={styles.checklist}>
      <legend>Documents Ready for Preview</legend>
      <ul className={styles.documents}>
        {items.map(({ id, title, description, required }) => (
          <li key={id}>
            <label className={styles.document}>
              <Checkbox checked={checked.includes(id)} onChange={(event) => {
                const isChecked = event.target.checked;
                setChecked((previous) => isChecked ? [...previous, id] : previous.filter((item) => item !== id));
                setResult("");
              }} />
              <span><strong>{title}</strong><span className={styles.note}>{description}</span></span>
              <Badge type={required ? "primary" : "inverse"} priority="secondary">{required ? "Required" : "Optional"}</Badge>
            </label>
          </li>
        ))}
      </ul>
      <div className={styles.toolbar}>
        <Button disabled={completed < required.length} onClick={() => setResult(onPreview(items.filter(({ id }) => checked.includes(id)).map(({ id }) => id)))}>
          View Preview
        </Button>
        <p role="status">{result || `${formatNumber.format(completed)} of ${formatNumber.format(required.length)} required document(s) ready`}</p>
      </div>
    </fieldset>
  );
}
