"use client";

import { ClaimTimeline, DocumentReadiness, InsuranceHistory } from "@/design-system/patterns";
import type { DocumentItem, HistoryRow, InsuranceState, TimelineStep } from "@/design-system/patterns";
import type { Showcase } from "./page";

const years = [1405, 1404];
const rows: HistoryRow[] = [
  { id: "1405-07", year: 1405, month: "Mehr", employer: "Ava Sample Workshop", days: 30, needsReview: false },
  { id: "1405-06", year: 1405, month: "Shahrivar", employer: "Ava Sample Workshop", days: 15, needsReview: true },
  { id: "1405-05", year: 1405, month: "Mordad", employer: "Ava Sample Workshop", days: 31, needsReview: false },
  { id: "1404-12", year: 1404, month: "Esfand", employer: "Sepehr Sample Workshop", days: 29, needsReview: false },
];
const steps: TimelineStep[] = [
  { id: "received", title: "Request Received", status: "done", date: "Azar 10, 1405", description: "Pilot request to review Shahrivar contribution history was received." },
  { id: "review", title: "Discrepancy Review", status: "current", date: "Azar 13, 1405", description: "The contribution report is under review. If supporting documents are needed, they will appear here." },
  { id: "resolved", title: "Outcome Announced", status: "next", description: "The outcome will be displayed in this step after review completion." },
];
const documents: DocumentItem[] = [
  { id: "history", title: "Contribution Report for Disputed Month", description: "Sample contribution history report for that month", required: true },
  { id: "evidence", title: "Supporting Employment Record", description: "Sample document showing the employment period", required: true },
  { id: "notes", title: "Additional Explanation", description: "Optional notes to clarify the discrepancy", required: false },
];

const history = (state: InsuranceState, onRetry?: () => void) => (
  <InsuranceHistory rows={rows} years={years} state={state} onRetry={onRetry} />
);
const timeline = (state: InsuranceState, onRetry?: () => void) => (
  <ClaimTimeline steps={steps} state={state} onRetry={onRetry} />
);
const readiness = (state: InsuranceState, onRetry?: () => void) => (
  <DocumentReadiness items={documents} state={state} onRetry={onRetry}
    onPreview={(ids) => `Pilot preview prepared with ${ids.length.toLocaleString("en-US")} document(s).`} />
);

export const showcases = [
  {
    id: "insurance-history",
    title: "Insurance History with Year & Discrepancy Filter",
    states: { default: history("default"), loading: history("loading"), empty: history("empty"), error: retry => history("error", retry) },
  },
  {
    id: "claim-timeline",
    title: "Record Discrepancy Tracking Timeline",
    states: { default: timeline("default"), loading: timeline("loading"), empty: timeline("empty"), error: retry => timeline("error", retry) },
  },
  {
    id: "document-readiness",
    title: "Document Readiness Checklist",
    states: { default: readiness("default"), loading: readiness("loading"), empty: readiness("empty"), error: retry => readiness("error", retry) },
  },
] satisfies Showcase[];
