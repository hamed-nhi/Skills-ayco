# Formal Meeting Minutes Template

Write the meeting minutes concisely for an executive audience in formal, clear language. Omit greetings and pleasantries. Keep each bullet point or table cell to a maximum of one or two short sentences. Record numbers, project names, team names, tools, and technical terms exactly as stated in the source.

- For confirmed dates and times, use the format `YYYY-MM-DD` and `HH:MM to HH:MM`. Mark any unknown field as `[Date]` or `[Time]`. The default classification is `"Internal — Management / Technical"`. If the user specifies a different classification, use that instead.
- Separate confirmed attendees with commas and list them in the same order in the signatures section. Use courtesy titles (`Mr.` / `Ms.`) if needed. Only include the mentor role for an individual whose role is confirmed, formatted as `[Name] (Mentor)`. If the user provides an allowed roster, list any names outside it only in a final `"Names Outside the Roster"` section.
- For any required section with no content, write `"Not discussed in this meeting"`. For an unspecified owner or deadline of an action item, write `"Not specified"`. Include the comparison table only when an explicit comparison was made, and include guiding principles only if discussed in the meeting. Preserve original English terms when mentioned in the source.
- Write the sections with the exact headings and order below. In Markdown output, use Markdown tables. Limit bold formatting to bullet titles, template labels, and key decision keywords. Add the `"Names Outside the Roster"` section after the minutes only when needed.

```markdown
# Formal Meeting Minutes: [Main Meeting Topic]

| Date | Time | Classification |
|---|---|---|
| [Date] | [Time] | Internal — Management / Technical |

## 1. Meeting Metadata

| | |
|---|---|
| Attendees | [Confirmed attendee names] |
| Absent Stakeholders | [Confirmed individuals] |
| Topic | [Meeting objective in one to two lines] |

**Key Summary:** [Meeting objective, main challenge, and outcome in three to four lines]

## 2. Key Discussion Points

| Challenge Raised | Mentor's Summary |
|---|---|
| [Challenge] | [Reasoning and summary of discussion] |

## 3. Concepts and Frameworks Discussed

- **[Concept Name]:** [Brief explanation]

| Criterion | [Concept A] | [Concept B] |
|---|---|---|
| [Criterion] | […] | […] |

**Guiding Principles:**
- **[Principle Name]:** [Brief explanation]

## 4. Decisions

1. [Confirmed decision]

## 5. Risks and Open Issues

- **[Risk or Ambiguity Title]:** [Brief explanation]

## 6. Action Items

| # | Action | Owner | Deadline |
|---|---|---|---|
| 1 | [Action and expected deliverable] | [Owner] | [Deadline or prerequisite] |

## Attendees' Signatures

[Attendee names, in the same order as Section 1]
```
