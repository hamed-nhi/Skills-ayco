"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import { AppShell, TextField, Pagination, PaginationPage, StatusBadge, Button, CheckboxField, DatePicker, Dropdown, DropdownOption, Tab, TabList, Toast } from "@/design-system";
import identity from "../identity.json";
import { ShowcaseFrame, type Showcase } from "./ShowcaseFrame";
import { showcases } from "./showcases";
import styles from "./gallery.module.css";
export type {Showcase} from "./ShowcaseFrame";

const layers = [["scope","Agent Outputs & Design System Coverage"],["principles","Principles & Product Identity"],["foundation","Foundations & Tokens"],["primitives","Core Primitives"],["patterns","Patterns & Product Scenarios"],["guidelines","Usage Guidelines"]] as const;
const standardLayers: {title: string; status: string; tone: "success" | "info" | "neutral"; summary: string}[] = [
  {title:"1. Requirements Discovery & Product Alignment", status:"Full coverage", tone:"success", summary:"Extracting visual requirements, resolving doc conflicts, and interviewing the product manager."},
  {title:"2. Design Principles & Brand Identity", status:"Partial coverage", tone:"info", summary:"Design principles, product name, and colors; excludes logo and illustration design."},
  {title:"3. Foundations & Tokens", status:"Partial coverage", tone:"info", summary:"Color, theme, typography, spacing, radius, and elevation; excludes motion and animation tokens."},
  {title:"4. Core Primitives & Accessibility", status:"Full coverage", tone:"success", summary:"34 ready-to-use base primitives, navigation shell, RTL support, and contrast checks."},
  {title:"5. Composed Patterns & States", status:"Full coverage", tone:"success", summary:"Ready-made patterns across 4 states (default, loading, empty, error) and mobile view."},
  {title:"6. Usage Guidelines & Technical Contract", status:"Full coverage", tone:"success", summary:"Do/Avoid rules, machine-readable integration contract, and usage guide."},
  {title:"7. Quality Assurance & Delivery", status:"Partial coverage", tone:"info", summary:"Plan approval, 6 automated checks, and ZIP bundle; excludes Figma sync."},
];
const agentOutputs: {title: string; inside: string; nextAgent: string}[] = [
  {
    title:"1. Approved Plan (ds-plan.json & ds-plan.md)",
    inside:"Product manager interview decisions, per-theme colors, design principles, pattern list, doc conflict resolutions, and plan approval hash.",
    nextAgent:"Tells the next agent exactly which decisions were made and why, keeping page design aligned with product goals.",
  },
  {
    title:"2. Design System Code Library (design-system/)",
    inside:"Ready-to-use base primitives, color and light/dark theme styles, typography, icons, common product patterns, and standard token files.",
    nextAgent:"Provides ready-made building blocks so the UI/UX agent builds pages directly from them instead of recreating buttons, tables, or forms.",
  },
  {
    title:"3. Technical Integration Contract (ds-contract.json)",
    inside:"Install path, path aliases, required dependencies, stylesheet load order, and the exact list of available component and pattern names.",
    nextAgent:"Eliminates technical guesswork so the next agent knows the exact name and import path for every component without errors.",
  },
  {
    title:"4. Usage Guide & Decisions Log (USAGE.md & decisions-log.md)",
    inside:"Simple instructions for each pattern, required props, and the rationale behind key decisions (such as safety locks or theming).",
    nextAgent:"Helps the next agent use patterns correctly and avoid violating prior product decisions on new pages.",
  },
  {
    title:"5. Interactive Gallery & Starter App (core-app/)",
    inside:"This live gallery with all default, loading, empty, and error states alongside a ready-made starter app (demo login, dashboard, users, and roles at /starter).",
    nextAgent:"Serves as both a live visual reference for real appearance and mobile view, and a ready starting point for building new pages.",
  },
  {
    title:"6. Health & Quality Report (verification.json)",
    inside:"Results of automated checks for build, color contrast, mobile responsiveness, RTL support, accessibility, and zero code errors or warnings.",
    nextAgent:"Ensures the delivered foundation is healthy and tested; if anything is incomplete, it pinpoints the exact issue.",
  },
  {
    title:"7. Final ZIP Bundle & Install Script (install-design-system.mjs)",
    inside:"All of the above files in a single versioned package, along with a safe install and update script.",
    nextAgent:"Enables clean, portable handoff to the next project and preserves consumer project customizations during updates.",
  },
];
const colors = {primary:"Primary", accent:"Accent",surface:"Surface",border:"Border",neutral:"Neutral",info:"Info",success:"Success",warning:"Warning",danger:"Danger",foreground:"Foreground",secondaryText:"Secondary text",strongSuccess:"Strong success",strongWarning:"Strong warning",strongDanger:"Strong danger"};
const typeScale = {heading:"Heading",body:"Body",caption:"Caption"};
const typeSamples = {heading:identity.displayName,body:identity.subtitle,caption:"Last updated"};
const tones = ["neutral", "info", "success", "warning", "danger"] as const;
const scaleLabels: Record<string, string> = {spacing:"Spacing scale",radius:"Border radius",elevation:"Elevation & shadow",grid:"Grid & breakpoints"};
const guidance = [
  ["Button hierarchy", "Show one primary action per decision.", "Do not place two equally emphasized buttons for a single decision."],
  ["Status and feedback", "Convey status meaning with text and badges alongside color.", "Do not rely on color alone for the user to understand errors or success."],
];
type ShellPlan = { showcaseId: string; previews: {label: string; layout: "sidebar" | "top"; footer: boolean; collapsible: boolean}[] };
const shellPlan = identity.appShell as ShellPlan | null;
// JSON imports infer a null-only type when an unversioned run is generated.
const revisionVersion: string | null = identity.revision.version as string | null;
const patterns = (showcases as readonly Showcase[]).filter(item => item.id !== shellPlan?.showcaseId);

function ShellPreview({ label, layout, footer, collapsible }: ShellPlan["previews"][number]) {
  const [expanded, setExpanded] = useState(true);
  return <div data-ds-shell-preview={layout} data-ds-shell-footer={footer} data-ds-shell-collapsible={collapsible}>
    <h4>{label}</h4>
    <AppShell brand={identity.displayName} layout={layout === "sidebar" ? "side" : "top"} menuLabel={label} activeHref="#primitives"
      links={expanded ? [{href:"#primitives", label:"Overview"}, {href:"#patterns", label:"Patterns"}] : []}
      footer={footer ? <Link href="#guidelines">Guidelines</Link> : undefined}
      actions={collapsible ? <Button appearance="outlined" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>Toggle menu</Button> : undefined}>
      <p>Content area and {label} navigation sample</p>
    </AppShell>
  </div>;
}

function luminance(value: string) {
  const hex = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (!hex) return undefined;
  const channels = hex.length === 3 ? [...hex].map(char => char + char) : hex.match(/../g)!;
  return channels.reduce((sum, channel, index) => {
    const color = parseInt(channel, 16) / 255;
    return sum + [0.2126, 0.7152, 0.0722][index] * (color <= 0.04045 ? color / 12.92 : ((color + 0.055) / 1.055) ** 2.4);
  }, 0);
}
function contrast(foreground: string, background: string) {
  const a = luminance(foreground);
  const b = luminance(background);
  return a === undefined || b === undefined ? "Needs measurement" : ((Math.max(a,b) + 0.05) / (Math.min(a,b) + 0.05)).toFixed(2) + ":1";
}
function entries<K extends string,V>(map:Record<K,V>){return Object.entries(map) as [K,V][];}
function jump(id:string){window.location.hash=id;}
export default function Gallery() {
  const [theme,setTheme] = useState<"light" | "dark">(identity.themeMode === "dark" ? "dark" : "light");
  const [active,setActive]=useState<string>("scope");
  const [page,setPage]=useState(1);
  const [selection,setSelection]=useState("All");
  const [tab,setTab]=useState(0);
  const [toast,setToast]=useState(false);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const update=()=>{
      const root = document.scrollingElement;
      if (root && root.scrollHeight > root.clientHeight && root.scrollHeight - root.clientHeight - root.scrollTop <= 2) {
        setActive("guidelines");
        return;
      }
      const current=layers.filter(([id])=>(document.getElementById(id)?.getBoundingClientRect().top ?? Infinity)<=100);
      setActive(current.at(-1)?.[0] ?? layers[0][0]);
    };
    update();
    window.addEventListener("scroll",update,{passive:true});
    window.addEventListener("hashchange",update);
    window.addEventListener("resize",update);
    return ()=>{
      window.removeEventListener("scroll",update);
      window.removeEventListener("hashchange",update);
      window.removeEventListener("resize",update);
    };
  },[]);
  const values = (identity.themeValues as Record<string, typeof identity.values>)[theme] ?? identity.values;
  return <div dir="rtl" data-theme={theme} className={styles.shell}>
    <aside className={styles.sidebar}><strong>{identity.displayName}</strong>
      <nav aria-label="Design system sections">{layers.map(([id,label])=><Link key={id} aria-current={active===id?"location":undefined} href={"#"+id}>{label}</Link>)}</nav>
      <Link className={styles.starter} href="/starter">Starter template ↗</Link>
    </aside>
    <main className={styles.gallery}>
      <header><h1>{identity.displayName} Design System</h1><p>{identity.subtitle}</p>
        {identity.themeMode === "dual" && <div role="group" aria-label="Display mode" className={styles.controls}><Button appearance={theme === "light" ? "filled" : "outlined"} aria-pressed={theme === "light"} onClick={() => setTheme("light")}>Light mode</Button><Button appearance={theme === "dark" ? "filled" : "outlined"} aria-pressed={theme === "dark"} onClick={() => setTheme("dark")}>Dark mode</Button></div>}
        <div className={styles.controls}>
          <StatusBadge tone="success">Plan approved</StatusBadge>
          {revisionVersion && <span>Version {revisionVersion}</span>}
          <time dateTime={identity.revision.approvedAt} data-approval-status={identity.revision.status}>{new Intl.DateTimeFormat("en-US", {dateStyle:"medium"}).format(new Date(identity.revision.approvedAt))}</time>
        </div>
      </header>
      <section id="scope">
        <details className={`${styles.card} ${styles.scopeDisclosure}`}>
          <summary className={styles.scopeSummary}>
            <span>What does this agent output and how does it help the next agent?</span>
            <StatusBadge tone="info">7 Deliverables · Design System Coverage</StatusBadge>
          </summary>
          <div className={styles.scopeBody}>
            <div>
              <div className={styles.coverageBanner}>
                <h3>Agent Outputs and Their Value for the Next Agent (UI/UX)</h3>
                <p>Below is a plain-language breakdown of exactly which files are generated, what each contains, and how it makes building product pages simpler and safer for the next agent:</p>
              </div>
              <div className={styles.coverageList}>
                {agentOutputs.map(({title,inside,nextAgent})=><div className={styles.coverageRow} key={title}>
                  <div className={styles.coverageTitle}><strong>{title}</strong></div>
                  <div className={styles.coverageInside}><strong>What is inside?</strong><p>{inside}</p></div>
                  <div className={styles.coverageWhy}><strong>How it helps the next agent (UI/UX)</strong><p>{nextAgent}</p></div>
                </div>)}
              </div>
            </div>
            <div>
              <h3>These 7 Deliverables Compared to a Standard Design System</h3>
              <p className={styles.scopeLead}>For transparent comparison, the coverage status of each standard design system layer in this agent:</p>
              <div className={styles.standardGrid}>
                {standardLayers.map(({title,status,tone,summary})=><div className={styles.standardItem} key={title}>
                  <div className={styles.standardHead}><strong>{title}</strong><StatusBadge tone={tone}>{status}</StatusBadge></div>
                  <p>{summary}</p>
                </div>)}
              </div>
              <div className={styles.outOfScope}>
                <strong>Out of Scope for This Agent (Next Steps)</strong>
                <p>Logo and illustration design, Figma workflows, animation and sound, building final product pages, live backend and user auth integration, and testing with a real screen reader.</p>
              </div>
            </div>
          </div>
        </details>
      </section>
      <section id="principles"><h2>{layers[1][1]}</h2>
        <div className={styles.card}>
          {identity.principles.length ? <ul className={styles.principles}>{(identity.principles as {title:string;decision:string;source:string}[]).map(({title,decision,source})=>
            <li key={decision}><strong>{title}: </strong>{decision}<small>{source}</small></li>)}</ul> : <p>No design principles were recorded in this version's plan.</p>}
        </div>
      </section>
      <section id="foundation"><h2>{layers[2][1]}</h2>
        <div className={styles.card}><h3>Color Palette & Semantic Roles</h3><div className={styles.palette}>
          {entries(colors).map(([role,label])=><div key={role}><span aria-hidden className={styles.chip} style={{backgroundColor:"var("+values[role].token+")"}}/>
            <strong>{label}</strong></div>)}
        </div></div>
        <div className={styles.card}>
          <h3>Typography & Density</h3>
          <dl className={styles.typeSamples}>
            {entries(typeScale).map(([role,label])=><div key={role}>
              <dt>{label}</dt>
              <dd style={{font:"var("+values[role].token+")"}}>
                {typeSamples[role]}
              </dd>
            </div>)}
          </dl>
          {(identity.typographySpecimens as {label: string; sample: string}[]).map(({label,sample}) =>
            <div key={label} data-ds-typography-specimen className={styles.specimen}><h4>{label}</h4>
              <p style={{font:"var("+values.body.token+")"}}><bdi dir="auto">{sample}</bdi></p></div>)}
          {identity.density && <p>Density: {identity.density}</p>}
        </div>
        <div className={styles.card}><h3>Spacing, Radius, Elevation & Grid</h3>
          <div className={styles.foundationGrid}>
            {Object.entries(identity.scales as Record<string,{token:string;value:string}[]>).map(([group, tokens])=>
              <div key={group} data-foundation-group={group}><h4>{scaleLabels[group] ?? group}</h4>
                <div className={styles.scale} data-scale={group} aria-hidden>{group==="grid"
                  ? Array.from({length:Number(tokens[0]?.value)},(_,index)=><span key={index}/>)
                  : null}</div>
                {group === "grid" ? <small>{Number(tokens[0]?.value)} columns on desktop · responsive layout on smaller widths</small> :
                  <div className={styles.scale} data-scale={group}>{tokens.map(({token,value})=>
                    <figure key={token}><span aria-hidden style={group==="spacing" ? {inlineSize:"var("+token+")"} : group==="radius" ? {borderRadius:"var("+token+")"} : {boxShadow:"var("+token+")"}}/>
                      <figcaption>{group === "elevation" ? ({"--ds-elevation-overlay":"Overlay layer","--ds-elevation-raised":"Raised surface","--ds-elevation-flat":"Flat surface"} as Record<string,string>)[token] ?? "Surface" : group === "radius" && token.endsWith("-full") ? "Pill" : `${parseFloat(value)} px`}</figcaption>
                    </figure>)}</div>}
              </div>)}
          </div>
        </div>
        <details className={styles.card} id="design-specifications">
          <summary>Run Specifications, Tokens & Contrast</summary>
          <dl className={styles.specs}>
            <div><dt>Run ID</dt><dd><code dir="ltr">{identity.revision.runId}</code></dd></div>
            <div><dt>Plan Hash</dt><dd><code dir="ltr">{identity.revision.planHash}</code></dd></div>
          </dl>
          <dl className={styles.specs}>
            {[...entries(colors), ...entries(typeScale), ["spacing","Base spacing"] as const].map(([role,label])=><div key={role}>
              <dt>{label}</dt>
              <dd><code dir="ltr">{values[role].token}</code><code dir="ltr">{values[role].value}</code></dd>
            </div>)}
          </dl>
          <dl className={styles.specs}>{Object.entries(identity.scales as Record<string,{token:string;value:string}[]>).map(([group,tokens])=>
            <div key={group}><dt>{scaleLabels[group] ?? group}</dt><dd>{tokens.map(({token,value})=><code key={token} dir="ltr">{token} = {value}</code>)}</dd></div>)}</dl>
          <h4>Text-on-Surface Contrast</h4>
          <ul><li>Primary text <bdi dir="ltr">{contrast(values.foreground.value, values.surface.value)}</bdi></li>
            <li>Button text on primary <bdi dir="ltr">{contrast(values.buttonText.value, values.primary.value)}</bdi></li>
            <li>Button text on accent <bdi dir="ltr">{contrast(values.buttonText.value, values.accent.value)}</bdi></li>
            <li>Secondary text <bdi dir="ltr">{contrast(values.secondaryText.value, values.surface.value)}</bdi></li>
            <li>Success text <bdi dir="ltr">{contrast(values.strongSuccess.value, values.success.value)}</bdi></li>
            <li>Warning text <bdi dir="ltr">{contrast(values.warningText.value, values.warning.value)}</bdi></li>
            <li>Danger text <bdi dir="ltr">{contrast(values.strongDanger.value, values.danger.value)}</bdi></li></ul>
          <p>The minimum contrast ratio for normal text at WCAG AA is 4.5:1.</p>
        </details>
      </section>
      <section id="primitives"><h2>{layers[3][1]}</h2>
        <ShowcaseFrame id="control-hierarchy" title="Control Hierarchy" states={{default:<div className={styles.controls}>
          <Button size="medium">Primary action</Button><Button size="medium" appearance="outlined">Secondary action</Button>
          <Button size="medium" appearance="text">Low-emphasis action</Button><Button size="medium" disabled>Disabled</Button><CheckboxField label="Select"/></div>}}/>
        <div className={styles.card}><h3>Input, Selection & Feedback</h3>
          <div className={styles.fieldSamples}><TextField labelPosition="above" label="Title" description="Focus the field to inspect its focus ring"/><TextField labelPosition="above" label="ID" error="Enter an ID"/></div>
          <h4>Dropdown Menu</h4>
          <Dropdown trigger={<Button appearance="outlined">Status · {selection} <span aria-hidden>▾</span></Button>}>{["All","Open","Closed"].map(value=><DropdownOption key={value} selected={value===selection} onClick={()=>setSelection(value)}>{value}</DropdownOption>)}</Dropdown>
          <h4>Toast Notification</h4>
          <Button appearance="outlined" onClick={()=>setToast(true)}>Show notification</Button>
          {toast && <Toast className={styles.feedback} dismissLabel="Dismiss notification" onDismiss={()=>setToast(false)}>Showing items · {selection}</Toast>}
          <h4>Pagination</h4>
          <Pagination aria-label="Results pagination" previousDisabled={page===1} nextDisabled={page===3} onPrevious={()=>setPage(page-1)} onNext={()=>setPage(page+1)}>{[1,2,3].map(n=><PaginationPage selected={page===n} key={n} onClick={()=>setPage(n)}>{n}</PaginationPage>)}</Pagination>
        </div>
        <div className={styles.card}><h3>Inline Alerts</h3>
          <div className={styles.alerts}>{(["info","success","warning","danger"] as const).map((tone,i)=>
            <div key={tone} data-tone={tone}><StatusBadge tone={tone}>{colors[tone]}</StatusBadge><p>{["Results have been updated.","Changes saved.","Review documents before submitting.","Submission failed. Please try again."][i]}</p></div>)}</div>
        </div>
        <div className={styles.card}><h3>Tabs, Dialog & Date Picker</h3>
          <TabList aria-label="Sample information view">{["Overview","Details"].map((label,index)=>
            <Tab key={label} selected={index===tab} aria-pressed={index===tab} onClick={()=>setTab(index)}>{label}</Tab>)}</TabList>
          <p role="status">{tab===0 ? "Sample information overview" : "Sample information details"}</p>
          <Button appearance="outlined" onClick={()=>dialog.current?.showModal()}>Open confirmation dialog</Button>
          <dialog ref={dialog} className={styles.dialog} aria-labelledby="gallery-dialog-title">
            <h4 id="gallery-dialog-title">Confirm Changes</h4><p>Close the dialog to return to the gallery.</p>
            <Button onClick={()=>dialog.current?.close()}>Close dialog</Button>
          </dialog>
          <h4>Date Picker</h4><DatePicker/>
        </div>
        {shellPlan && <ShowcaseFrame id={shellPlan.showcaseId} title="App Shell" states={{default:
          shellPlan.previews.map(preview => <ShellPreview key={preview.label} {...preview}/>)
        }}/>}
        <ShowcaseFrame id="semantic-status" title="Semantic Statuses" states={{default:<div className={styles.controls}>{tones.map(tone=>
          <StatusBadge key={tone} tone={tone}>{colors[tone]}</StatusBadge>)}</div>}}/>
      </section>
      <section id="patterns"><h2>{layers[4][1]}</h2>
        <Dropdown trigger={<Button appearance="outlined">Jump to a pattern <span aria-hidden>▾</span></Button>}>{patterns.map(({id,title})=><DropdownOption key={id} onClick={()=>jump(id+"-title")}>{title}</DropdownOption>)}</Dropdown>
        {patterns.map(item=><ShowcaseFrame key={item.id} {...item} pageTheme={theme} allowThemePreview={identity.themeMode === "dual"} recommendedTheme={(identity.itemThemes as Record<string,"light"|"dark">)[item.id] ?? item.theme} viewport={(identity.viewports as Record<string,"desktop"|"mobile">)[item.id] ?? item.viewport}/>)}
      </section>
      <section id="guidelines"><h2>{layers[5][1]}</h2>
        {[...guidance, ...(identity.usageGuidelines as {title:string; do:string; avoid:string}[])
          .filter(rule => {
            const text = `${rule.title} ${rule.do} ${rule.avoid}`;
            const duplicatesCore = guidance.some(([coreTitle]) => coreTitle === rule.title) ||
              (/rely solely on color|color alone|depend.*color/i.test(text) && !/lock|safety|crew|field|night/i.test(text));
            return !duplicatesCore;
          })
          .map(rule => [rule.title, rule.do, rule.avoid])].map(([title,doThis,avoid])=><div className={styles.card} key={title}>
          <h3>{title}</h3><dl className={styles.guidance}><div data-guidance="do"><dt><svg aria-hidden viewBox="0 0 16 16"><path d="m3 8 3 3 7-7"/></svg>Do</dt><dd>{doThis}</dd></div><div data-guidance="avoid"><dt><svg aria-hidden viewBox="0 0 16 16"><path d="m4 4 8 8m0-8-8 8"/></svg>Avoid</dt><dd>{avoid}</dd></div></dl>
        </div>)}
      </section>
    </main></div>;
}
