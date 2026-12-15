# Voice to Meeting Report

A standalone Codex skill for transcribing meeting recordings and producing formal Persian minutes for management.

## Install

Copy this entire directory into your Codex skills directory, usually `~/.codex/skills/` or `$CODEX_HOME/skills/`. In a new chat, attach a recording and invoke `$voice-to-meeting-report`.

> $voice-to-meeting-report Prepare formal Persian minutes from the attached audio. Include the transcript separately and use the bundled Word template.

Audio processing depends on the transcription tools available in the session. If the recording cannot be processed, provide its transcript. Supply an approved participant roster if the minutes require one. Markdown is the default output. The bundled Persian Word template supports editable, right-to-left minutes.
