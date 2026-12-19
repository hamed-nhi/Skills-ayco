"use client";
import { useState, type ReactNode } from "react";
import { Button } from "@/design-system";
import styles from "./gallery.module.css";

const labels = {default:"Default", loading:"Loading", empty:"Empty", error:"Error"};
export type State = keyof typeof labels;
export type Showcase = {
  id: string;
  title: string;
  viewport?: "desktop" | "mobile";
  theme?: "light" | "dark";
  states: Partial<Record<Exclude<State, "error">, ReactNode>> & {
    error?: ReactNode | ((onRetry: () => void) => ReactNode);
  };
};

type ShowcaseFrameProps = Showcase & {
  pageTheme?: "light" | "dark";
  allowThemePreview?: boolean;
  recommendedTheme?: "light" | "dark";
};

export function ShowcaseFrame({
  id,
  title,
  states,
  viewport = "desktop",
  pageTheme,
  allowThemePreview = false,
  recommendedTheme,
}: ShowcaseFrameProps) {
  const keys = (Object.keys(labels) as State[]).filter(key => states[key] != null);
  const [active, setActive] = useState<State>("default");
  const [matrix, setMatrix] = useState(false);
  const [override, setOverride] = useState<{ base: string; theme: "light" | "dark" } | null>(null);
  const previewTheme = override && override.base === (pageTheme ?? "") ? override.theme : null;
  function show(state: State) {
    setActive(state);
    setMatrix(false);
  }
  function retry() {
    show("default");
    document.getElementById(id+"-state-default")?.focus();
  }
  const canPreviewTheme = Boolean(allowThemePreview && recommendedTheme && recommendedTheme !== pageTheme);
  return <article className={styles.card} aria-labelledby={id+"-title"}>
    <h3 id={id+"-title"}>{title}</h3>
    <div className={styles.controls}>
      {keys.length > 1 && <><div role="group" aria-label={"State "+title} className={styles.segment}>
        {keys.map(key => <Button key={key} id={id+"-state-"+key} aria-pressed={!matrix && active === key} appearance={!matrix && active === key ? "filled":"text"}
          onClick={()=>show(key)}>{labels[key]}</Button>)}
      </div><Button appearance="text" data-ds-matrix-toggle aria-pressed={matrix} onClick={()=>setMatrix(!matrix)}>Show all states side-by-side</Button></>}
      {canPreviewTheme && <Button appearance={previewTheme ? "outlined" : "text"} data-ds-theme-preview-toggle aria-pressed={Boolean(previewTheme)}
        onClick={() => setOverride(previewTheme ? null : { base: pageTheme ?? "", theme: recommendedTheme! })}>
        {previewTheme ? "Return to page theme" : (recommendedTheme === "dark" ? "Preview recommended theme (dark)" : "Preview recommended theme (light)")}
      </Button>}
    </div>
    <div data-ds-matrix={matrix || undefined} className={matrix ? styles.matrix : undefined}>
      {keys.map(key=>{
        const content = states[key];
        return <section hidden={!matrix && key!==active} key={key} data-ds-showcase={id} data-ds-state={key}>
          {matrix && <h4>{labels[key]}</h4>}
          <div data-ds-state-content data-theme={previewTheme ?? undefined} className={viewport === "mobile" ? styles.mobilePreview : undefined}>
            {viewport === "mobile" && <div className={styles.mobileLabel}>Mobile view · 390px</div>}
            {typeof content === "function" ? content(retry) : content}
          </div>
        </section>;
      })}
    </div>
  </article>;
}
