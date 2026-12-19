"use client";
import { type ReactNode } from "react";
import { StatusBadge, TextField } from "@/design-system";
import { SearchableQueue, StatusTimeline, AvailabilityCard, BlockedAction, type Column, type PatternState } from "@/design-system/patterns";
import type { Showcase } from "./page";

const copy = {loading:"Loading data…", empty:"No data to display.", error:"Failed to load data.", retry:"Retry"};
const incidents = [
  {id:"FD-204-N", severity:"Critical · Life Hazard", rank:1, elapsed:"00:18:22", load:"350", tone:"danger" as const},
  {id:"FD-132-M", severity:"High", rank:2, elapsed:"00:34:10", load:"220", tone:"warning" as const},
  {id:"FD-218-A", severity:"Medium", rank:3, elapsed:"00:12:05", load:"180", tone:"info" as const},
  {id:"FD-090-B", severity:"Scheduled Maintenance", rank:4, elapsed:"00:04:00", load:"70", tone:"neutral" as const},
];
type Incident = typeof incidents[number];
const columns: Column<Incident>[] = [
  {id:"severity", heading:"Severity", render: row => <StatusBadge tone={row.tone}>{row.severity}</StatusBadge>},
  {id:"feeder", heading:"Feeder", render: row => <bdi dir="ltr">{row.id}</bdi>},
  {id:"load", heading:"Load", render: row => row.load},
  {id:"duration", heading:"Outage Duration", render: row => <bdi dir="ltr">{row.elapsed}</bdi>},
];
function showcase(id: string,title: string, render:(state:PatternState,retry?:()=>void)=>ReactNode): Showcase {
  return {id,title,states:{default:render("default"),loading:render("loading"),empty:render("empty"),error:retry=>render("error",retry)}};
}
export const showcases: Showcase[] = [
  showcase("incident-queue","Incident Queue",(state,onRetry)=><SearchableQueue {...{state,copy,onRetry,columns}} items={incidents} getKey={row=>row.id} label="Grid Incident Queue" search={{label:"Search feeder",actionLabel:"Search",matches:(row,q)=>row.id.toLowerCase().includes(q.toLowerCase())}} filter={{label:"Incident severity",options:[{value:"all",label:"All"},{value:"critical",label:"Critical"}],matches:(row,v)=>v==="all"||row.rank===1}} sort={{label:"Sort by",options:[{value:"severity",label:"Risk priority"},{value:"id",label:"Feeder ID"}],compare:(a,b,v)=>v==="severity"?a.rank-b.rank:a.id.localeCompare(b.id)}}/>),
  showcase("field-mission","Field Mission",(state,onRetry)=><StatusTimeline {...{state,copy,onRetry}} items={[
    {id:"dispatch",title:"Crew Dispatched",date:"1405/09/21"},
    {id:"arrival",title:"On Site",current:true,status:{tone:"warning",label:"Resolving Fault"},details:"Feeder FD-204-N; restoration time is not yet known."},
    {id:"finish",title:"Log Safe Clearance",details:"After completing work and verifying safety requirements"},
  ]}/>),
  showcase("safety-lock","Safety Checklist & Lock",(state,onRetry)=><BlockedAction {...{state,copy,onRetry}} label="Feeder FD-204-N Blocker Check" blockers={["North Crew — Active presence on feeder", "Maintenance Crew — Clearance not confirmed"]} checklist={["All personnel clearance logged", "Temporary grounding removed"]} actionLabel="Bulk Close Reports"/>),
  showcase("public-status","Subscriber Inquiry",(state,onRetry)=><><TextField aria-label="13-digit Subscription ID" placeholder="13-digit Subscription ID" /><AvailabilityCard {...{state,copy,onRetry}} title="Outage Status" status="Field Inspection in Progress" tone="warning" message="Restoration time is not yet known. Last update: 10:30" action={{label:"Check Again",disabled:false,onClick:()=>{}}}/></>),
];
