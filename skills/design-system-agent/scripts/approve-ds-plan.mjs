import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadPlan, planHash, writeJson } from "./ds-run.mjs";
import { renderPlan } from "./render-ds-plan.mjs";

const [file] = process.argv.slice(2);
try {
  if (!file || process.argv.length !== 3) throw new Error("Usage: node scripts/approve-ds-plan.mjs <plan.json>");
  const plan = await loadPlan(file, false);
  if (plan.conflicts.some(({ resolution }) => !resolution?.trim())) throw new Error("Resolve all conflicts before approval");
  if (plan.schemaVersion === 4) await renderPlan(file);
  if (plan.approval.status !== "approved" || plan.approval.planHash !== planHash(plan)) {
    plan.approval = { status: "approved", approvedAt: new Date().toISOString(), planHash: planHash(plan) };
    await writeJson(file, plan);
  }
  const markdown = path.join(path.dirname(file), "ds-plan.md");
  const current = await readFile(markdown, "utf8").catch(error => {
    if (error.code === "ENOENT") return "# Design System Plan\n";
    throw error;
  });
  const status = `**Plan Status: Approved** · ${plan.approval.approvedAt} · \`${plan.approval.planHash}\``;
  const content = current.replace(/^(?:\*\*Plan Status:[^\r\n]*?\*\*|Plan Status:|Plan status in `approval` section).*\r?\n(?:\r?\n)?/imu, "");
  const headingEnd = content.startsWith("# ") ? (content.indexOf("\n") + 1 || content.length) : 0;
  await writeFile(markdown, content.slice(0, headingEnd).trimEnd() + (headingEnd ? "\n\n" : "") + status + "\n\n" + content.slice(headingEnd).trimStart());
  console.log(`Approved ${plan.project.slug ?? plan.project} ${plan.approval.planHash}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
