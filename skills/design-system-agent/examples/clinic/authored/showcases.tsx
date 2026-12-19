"use client";

import { useState } from "react";
import { PatientQueueBoard, TimeSlotSelector } from "@/design-system/patterns";
import type { Showcase } from "./page";

const rows = [
  { id: "visit-1", label: "Sample Visit 1", time: "09:00", waiting: true },
  { id: "visit-2", label: "Sample Visit 2", time: "09:30", waiting: false },
];
const slots = [
  { id: "0900", time: "09:00", booked: false },
  { id: "0930", time: "09:30", booked: true },
  { id: "1000", time: "10:00", booked: false },
];
const day = "Saturday, Azar 21";

function TimeSlotDemo() {
  const [selectedId, setSelectedId] = useState<string | null>("0900");
  return <TimeSlotSelector day={day} slots={slots} state="default" selectedId={selectedId} onSelect={setSelectedId} />;
}

export const showcases = [
  {
    id: "patient-queue",
    title: "Patient Reception Queue",
    states: {
      default: <PatientQueueBoard rows={rows} state="default" onAction={(action, ids) => {
        const label = action === "sms-preview" ? "SMS preview" : "Cancellation preview";
        return `${label} prepared for ${ids.length.toLocaleString("en-US")} visit(s).`;
      }} />,
      loading: <PatientQueueBoard rows={[]} state="loading" onAction={() => ""} />,
      empty: <PatientQueueBoard rows={[]} state="empty" onAction={() => ""} />,
      error: <PatientQueueBoard rows={[]} state="error" onAction={() => ""} />,
    },
  },
  {
    id: "time-slot-selector",
    title: "Appointment Time Slot Selector",
    states: {
      default: <TimeSlotDemo />,
      loading: <TimeSlotSelector day={day} slots={[]} state="loading" selectedId={null} onSelect={() => {}} />,
      empty: <TimeSlotSelector day={day} slots={[]} state="empty" selectedId={null} onSelect={() => {}} />,
      error: <TimeSlotSelector day={day} slots={[]} state="error" selectedId={null} onSelect={() => {}} />,
    },
  },
] satisfies Showcase[];
