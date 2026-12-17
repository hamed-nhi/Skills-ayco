# Output Templates

Use the template matching the active mode. Keep reports concise, evidence-backed, and free of filler.

---

## Mode A Template (`pair-audit`: Generator vs. Evaluator)

```markdown
## Pair-Audit Summary
- **Domains Identified:** <comma-separated list extracted from prompts>
- **Findings:** <N Critical, N Major, N Minor>

### Alignment Matrix
| ID | Axis | Severity | Generator Ref | Evaluator Ref | Summary |
| --- | --- | --- | --- | --- | --- |
| F1 | Direct Conflict | Critical | Section/Quote | Section/Quote | ... |

### Surgical Patches

#### [F1] <Short Title> — Target: <Generator | Evaluator | Both>
- **Why:** <Exact conflict or gap being resolved>
- **Expected Effect:** <Concrete behavioral change>
- **Domain Safety (Blast-Radius Check):** <Why other domains/rules remain unaffected>

**Before:**
```text
<exact minimal snippet from target prompt>
```

**After:**
```text
<minimal surgical replacement>
```
```

---

## Mode B Template (`version-audit`: `v1.0` -> `v1.1`)

### When Clean (`APPROVED`)

```markdown
## Version-Audit Verdict: APPROVED

### Verified Effective Changes
- **<Change 1>:** <What changed and why it improves behavior without side effects>
- **<Change 2>:** ...

### Regression & Domain Safety Check
- Cross-Domain Regression: None detected
- Constraint Erosion: None detected
- New Ambiguity / Contradiction: None detected

No additional edits recommended.
```

### When Issues Exist (`NEEDS SURGICAL FIX`)

```markdown
## Version-Audit Verdict: NEEDS SURGICAL FIX

### Effective Changes to Keep
- **<Change>:** <Brief confirmation>

### Issues Detected
| ID | Risk Axis | Severity | v1.1 Location | Impact |
| --- | --- | --- | --- | --- |
| R1 | Cross-Domain Regression | Major | Section/Quote | ... |

### Surgical Patches on `v1.1`

#### [R1] <Short Title>
- **Why:** <Exact regression, ambiguity, or contradiction introduced in v1.1>
- **Expected Effect:** <How the fix restores safety while preserving v1.1's goal>
- **Domain Safety (Blast-Radius Check):** <Verification that other domains remain intact>

**Before (`v1.1`):**
```text
<exact minimal snippet from v1.1>
```

**After:**
```text
<minimal surgical replacement>
```
```
