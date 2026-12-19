"use client";

import { useState, type ReactNode } from "react";
import {Choice} from "@/design-system/patterns/choice";
import styles from "@/design-system/patterns/patterns.module.css";
import { Checkbox, StatusBadge, Button, FileItem } from "@/design-system";
import { AttachmentChecklist, DualNoteComposer, PrefillReviewForm, RecordDetails, RecordTable, SearchableQueue, StatusTimeline } from "@/design-system/patterns";
import type { Column, NoteDraft, PatternState } from "@/design-system/patterns";
import type { Showcase } from "./page";

type History = { id: string; year: number; month: string; employer: string; days: number; discrepancy: boolean };
type IntakeValues = { period: string; employer: string; explanation: string };
const blankIntake = { period: "", employer: "", explanation: "" };
const number = new Intl.NumberFormat("en-US", { useGrouping: false });
const rows: History[] = [
  { id: "1405-07", year: 1405, month: "Mehr", employer: "Ava Sample Workshop", days: 30, discrepancy: false },
  { id: "1405-06", year: 1405, month: "Shahrivar", employer: "Ava Sample Workshop", days: 15, discrepancy: true },
  { id: "1405-05", year: 1405, month: "Mordad", employer: "Ava Sample Workshop", days: 31, discrepancy: false },
  { id: "1404-12", year: 1404, month: "Esfand", employer: "Sepehr Sample Workshop", days: 29, discrepancy: false },
];
const attachmentItems = [
  { id: "history", label: "Contribution Report for Disputed Month", required: true, fileName: "sample-history.pdf" },
  { id: "evidence", label: "Supporting Employment Record", required: true, fileName: "sample-evidence.pdf" },
  { id: "notes", label: "Additional Explanation", required: false, fileName: "sample-note.png" },
].map((item) => ({ ...item, badge: <StatusBadge tone={item.required ? "info" : "neutral"}>{item.required ? "Required" : "Optional"}</StatusBadge> }));

const statuses = {
  open: { title: "Open", color: "info" },
  documents: { title: "Awaiting Documents", color: "warning" },
  closed: { title: "Closed", color: "success" },
} as const;
type ReviewCase = {
  code: string; topic: string; applicant: string; date: string; dateOrder: number;
  status: keyof typeof statuses; description: string; documents: { name: string; accepted: boolean }[]; internalNote?: string;
};
const cases: ReviewCase[] = [
  { code: "B-1042", topic: "Shahrivar Record Discrepancy", applicant: "Sample Member 1", date: "Azar 10, 1405", dateOrder: 14050910,
    status: "open", description: "15 days of contribution are recorded in the report, and the month's day count is disputed.",
    documents: [{ name: "sample-history.pdf", accepted: true }, { name: "sample-evidence.pdf", accepted: false }],
    internalNote: "Comparing recorded days with the sample report is in the review queue." },
  { code: "B-1047", topic: "Unrecorded History", applicant: "Sample Member 2", date: "Azar 12, 1405", dateOrder: 14050912,
    status: "open", description: "One month's contribution record is missing from the list.", documents: [] },
  { code: "B-1049", topic: "Supporting Document Completion", applicant: "Sample Member 3", date: "Azar 13, 1405", dateOrder: 14050913,
    status: "documents", description: "Awaiting receipt of sample supporting document.", documents: [{ name: "sample-history-3.pdf", accepted: true }] },
];
const outcomes = [
  { value: "supplement", label: "Request Additional Documents" },
  { value: "accept", label: "Approve" },
  { value: "reject", label: "Reject Request" },
];

const copy = (subject: string) => ({
  loading: `Loading ${subject}…`, empty: `No ${subject} found.`,
  error: `Failed to load ${subject}.`, retry: "Retry",
});
const badge = (status: ReviewCase["status"]) => <StatusBadge tone={statuses[status].color}>{statuses[status].title}</StatusBadge>;

function Summary({ entries }: { entries: [string, string][] }) {
  return <dl className={styles.detailGrid}>{entries.map(([label, value]) => <div key={label}><dt><strong>{label}</strong></dt><dd>{value}</dd></div>)}</dl>;
}

function intake(state: PatternState, onRetry?: () => void, initialValues = blankIntake, key?: number) {
  return <PrefillReviewForm<IntakeValues> key={key} state={state} copy={copy("discrepancy form")} onRetry={onRetry} initialValues={initialValues}
    fields={[
      { name: "period", label: "Contribution Month & Year", placeholder: "e.g., Shahrivar 1405", required: true },
      { name: "employer", label: "Employer Name", required: true },
      { name: "explanation", label: "Discrepancy Explanation", multiline: true, required: true },
    ]}
    labels={{ steps: "Discrepancy Submission Steps", edit: "Discrepancy Details", review: "Review & Submit", next: "Review Request", back: "Back & Edit", submit: "Submit Pilot Request" }}
    validate={(values) => Object.fromEntries(Object.entries(values).filter(([, value]) => !value.trim()).map(([name]) => [name, "Please enter this field."]))}
    renderReview={({ period, employer, explanation }) => <><h4>Request Summary</h4><Summary entries={[["Period", period], ["Employer", employer], ["Description", explanation]]} /></>}
    confirmation="Pilot request submitted." />;
}

function HistoryScenario({ state, onRetry }: { state: PatternState; onRetry?: () => void }) {
  const [year, setYear] = useState(1405);
  const [onlyDiscrepancies, setOnlyDiscrepancies] = useState(false);
  const [selection, setSelection] = useState<{ revision: number; initial: IntakeValues }>();
  const start = (item?: History) => setSelection((previous) => ({
    revision: (previous?.revision ?? 0) + 1,
    initial: item ? { period: `${item.month} ${number.format(item.year)}`, employer: item.employer, explanation: "" } : blankIntake,
  }));
  const columns: Column<History>[] = [
    { id: "month", heading: "Month", render: (item) => item.month },
    { id: "employer", heading: "Employer", render: (item) => item.employer },
    { id: "days", heading: "Insured Days", render: (item) => number.format(item.days) },
    { id: "status", heading: "Status", render: (item) => <StatusBadge tone={item.discrepancy ? "warning" : "success"}>{item.discrepancy ? "Needs Review" : "Recorded"}</StatusBadge> },
    { id: "action", heading: "Action", render: (item) => <Button appearance="outlined" aria-label={`Report discrepancy for ${item.month}`} onClick={() => start(item)}>Report Discrepancy</Button> },
  ];
  return <>
    <RecordTable state={state} copy={copy("insurance history")} onRetry={onRetry} label="Insurance History Table" columns={columns} getKey={(item) => item.id}
      items={rows.filter((item) => item.year === year && (!onlyDiscrepancies || item.discrepancy))} renderSummary={(count) => `${number.format(count)} month(s) shown`}
      toolbar={<div className={styles.toolbar}>
        <Choice label="Contribution Year" value={String(year)} options={[1405,1404].map(y=>({value:String(y),label:number.format(y)}))} onChange={y=>setYear(Number(y))}/>
        <label className={styles.check}><Checkbox checked={onlyDiscrepancies} onChange={e=>setOnlyDiscrepancies(e.target.checked)}/> Needs Review Only</label>
        <Button size="medium" onClick={() => start()}>New Request</Button>
      </div>} />
    {selection && <><h4 tabIndex={-1} ref={(heading) => { heading?.focus(); }}>Discrepancy Request Form</h4>{intake("default", undefined, selection.initial, selection.revision)}</>}
  </>;
}

function timeline(state: PatternState, onRetry?: () => void) {
  return <StatusTimeline state={state} copy={copy("claim steps")} onRetry={onRetry} items={[
    { id: "received", title: "Request Received", status: {tone:"success",label:"Completed"}, date: "Azar 10, 1405", details: <p>Request to review Shahrivar contribution history was received.</p> },
    { id: "review", title: "Document Completion", status: {tone:"info",label:"Current Step"}, date: "Azar 13, 1405", current: true,
      details: <p>To continue the review, the disputed month's report and one supporting document are required.</p>,
      action: <Button appearance="outlined" onClick={()=>{window.location.hash="document-completion-title"}}>Complete Requested Documents</Button> },
    { id: "resolved", title: "Outcome Announced", status: {tone:"neutral",label:"Pending"}, details: <p>The outcome will be displayed here after reviewing the documents.</p> },
  ]} />;
}

function completion(state: PatternState, onRetry?: () => void) {
  return <AttachmentChecklist state={state} copy={copy("supplementary documents")} onRetry={onRetry} items={attachmentItems} accept=".pdf,.png"
    validateFile={(file) => !/\.(pdf|png)$/i.test(file.name) || file.size > 5 * 1024 * 1024 ? "Select a PDF or PNG file up to 5 MB." : undefined}
    renderItemAction={(item, select) => <div><Button appearance="outlined" onClick={() => {
      const sample = attachmentItems.find(({ id }) => id === item.id);
      if (sample) select(new File(["pilot data"], sample.fileName));
    }}>Use Sample File</Button></div>}
    labels={{ choose: ({ label }) => `Choose file for ${label}`, remove: ({ label }) => `Remove file for ${label}`, selected: "Ready to submit", submit: "Submit Document Completion" }}
    renderProgress={(count, total) => `${number.format(count)} of ${number.format(total)} required document(s) ready`}
    confirmation="Document completion recorded in sample." />;
}

function caseReview(state: PatternState, onRetry?: () => void, item = cases[0]) {
  return <RecordDetails state={state} copy={copy("case")} onRetry={onRetry}
    header={<><strong>{item.topic}</strong><bdi>{item.code}</bdi>{badge(item.status)}</>} sections={[
      { id: "info", title: "Request Details", expanded: true, content: <Summary entries={[["Applicant", item.applicant], ["Received Date", item.date], ["Description", item.description]]} /> },
      { id: "files", title: "Document Status", content: item.documents.length ? item.documents.map(({ name, accepted }) =>
        <FileItem key={name} fileName={name} status={accepted ? "uploaded" : "error"} statusLabel={accepted ? "Accepted" : "Needs Revision"} removeAriaLabel="Remove document" />)
        : <p>No documents are attached to this case.</p> },
      { id: "private", title: "Caseworker Internal Note", content: <p>{item.internalNote || "No internal note recorded yet."}</p> },
    ]} />;
}

function outcome(state: PatternState, onRetry?: () => void, onSubmit?: (draft: NoteDraft) => void) {
  return <DualNoteComposer state={state} copy={copy("outcome form")} onRetry={onRetry} options={outcomes}
    labels={{ option: "Review Outcome", primary: "Explanation for Member", secondary: "Caseworker Internal Note", secondaryHint: "This note is not shown in the member's message.", preview: "Preview Outcome", back: "Edit Outcome", submit: "Submit Pilot Outcome" }}
    primaryRequired={(option) => option !== "accept"}
    validate={({ option, primaryNote }) => option !== "accept" && !primaryNote.trim()
      ? { primaryNote: option === "reject" ? "Write the rejection reason for the member." : "Specify the required documents." } : {}}
    renderPreview={({ option, primaryNote, secondaryNote }) => <>
      <section><strong>What the Member Sees</strong><p>{outcomes.find(({ value }) => value === option)?.label}</p><p>{primaryNote.trim() || "Your request review is complete."}</p></section>
      <section><strong>Caseworker Internal Note</strong><p>{secondaryNote.trim() || "No note recorded."}</p></section>
    </>}
    confirmation="Pilot outcome recorded." onSubmit={onSubmit} />;
}

function QueueScenario({ state, onRetry }: { state: PatternState; onRetry?: () => void }) {
  const [items, setItems] = useState(cases);
  const [selectedCode, setSelectedCode] = useState<string>();
  const selected = items.find(({ code }) => code === selectedCode);
  const columns: Column<ReviewCase>[] = [
    { id: "code", heading: "Tracking Code", render: (item) => <bdi>{item.code}</bdi> },
    { id: "subject", heading: "Topic", render: (item) => item.topic },
    { id: "date", heading: "Date", render: (item) => item.date },
    { id: "status", heading: "Status", render: (item) => badge(item.status) },
    { id: "open", heading: "Action", render: (item) =>
      <Button appearance="outlined" aria-label={`Open case ${item.code}`} onClick={() => setSelectedCode(item.code)}>Open Case</Button> },
  ];
  return <>
    <SearchableQueue state={state} copy={{ ...copy("review queue"), empty: "No cases found matching these filters." }} onRetry={onRetry}
      items={items} columns={columns} getKey={(item) => item.code} label="Review Case Queue" renderSummary={(count) => `${number.format(count)} case(s)`}
      search={{ label: "Tracking Code", actionLabel: "Search", matches: (item, query) => item.code.toLowerCase().includes(query.trim().toLowerCase()) }}
      filter={{ label: "Status", options: [{ value: "all", label: "All" }, ...Object.entries(statuses).map(([value, { title }]) => ({ value, label: title }))],
        matches: (item, value) => value === "all" || item.status === value }}
      sort={{ label: "Sort", options: [{ value: "priority", label: "Oldest Open Requests" }, { value: "newest", label: "Newest Requests" }],
        compare: (a, b, order) => order === "newest" ? b.dateOrder - a.dateOrder
          : Number(b.status === "open") - Number(a.status === "open") || a.dateOrder - b.dateOrder }} />
    {selected && <div key={selected.code}>
      <h4 tabIndex={-1} ref={(heading) => { heading?.focus(); }}>Case {selected.code}</h4>
      {caseReview("default", undefined, selected)}
      <h4>Record Case Outcome</h4>
      {outcome("default", undefined, ({ option, secondaryNote }) => setItems((previous) => previous.map((item) =>
        item.code === selectedCode ? { ...item, status: option === "supplement" ? "documents" : "closed", internalNote: secondaryNote.trim() || item.internalNote } : item)))}
    </div>}
  </>;
}

type Render = (state: PatternState, retry?: () => void) => ReactNode;
function showcase(id: string, title: string, render: Render, hasEmpty = true): Showcase {
  return {
    id,
    title,
    states: {
      default: render("default"),
      loading: render("loading"),
      ...(hasEmpty ? { empty: render("empty") } : {}),
      error: retry => render("error", retry),
    },
  };
}

export const showcases = [
  showcase("insurance-history", "Member · History & Discrepancy Intake", (state, onRetry) => <HistoryScenario state={state} onRetry={onRetry} />),
  showcase("discrepancy-intake", "Member · Review & Submit Request", intake, false),
  showcase("request-timeline", "Member · Tracking & Next Action", timeline),
  showcase("document-completion", "Member · Document Completion", completion),
  showcase("review-work-queue", "Caseworker · Case Review Queue", (state, onRetry) => <QueueScenario state={state} onRetry={onRetry} />),
  showcase("case-review", "Caseworker · Case & Document Summary", caseReview),
  showcase("review-outcome", "Caseworker · Preview & Record Outcome", outcome, false),
];
