---
name: voice-to-meeting-report
description: Transcribe an accessible meeting recording and turn it into formal minutes for management. Use for voice-to-minutes requests such as "create formal meeting minutes from this voice recording" or when explicitly invoked.
---

# Voice Recording to Formal Meeting Minutes

1. Acting as the meeting secretary, process the recorded file using an available audio transcription tool. Transcribe the text in the original spoken language. Do not guess uncertain speakers, numbers, or words, and mark unclear segments in the transcript with a timestamp when possible. If direct processing is not possible, ask for a transcript of the same file. Deliver the full transcript separately from the minutes only if requested.
2. Draft the meeting minutes based on reliable content from the recording and explicit corrections from the user. Merely hearing a name mentioned does not confirm attendance or absence. If the user provides an allowed roster, use the spelling from that roster as the standard and record any names outside it only in the final section per the template. If no roster is provided, use the confirmed names from the meeting.
3. Follow the [formal minutes template](references/persian-minutes.md) with the exact headings, order, and tables. Summarize the mentor's remarks only with verifiable attribution. Distinguish between proposals, confirmed decisions, and agreed action items. Before delivery, verify times, names, decisions, action owners and deadlines, and signature order against the source.
4. The default output format is Markdown. For Word, use the user-requested template or a copy of the [right-to-left Word template](assets/meeting-report-template-fa.docx). Replace sample rows with the meeting data and verify table layout and readability.
