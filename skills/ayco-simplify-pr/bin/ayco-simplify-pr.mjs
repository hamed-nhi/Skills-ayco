#!/usr/bin/env node

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const START_INSTALL_URL = 'https://ayco-simplify.local/start#install';
const PROJECT_INSTALL_COMMAND = 'npx -y skills@latest add https://ayco-simplify.local --skill ayco-simplify --copy';
const GLOBAL_INSTALL_COMMAND = 'npx -y skills@latest add https://ayco-simplify.local --skill ayco-simplify --global --copy';
const args = process.argv.slice(2);
const wantsJson = args.includes('--json');
const here = path.dirname(fileURLToPath(import.meta.url));
const skillRoot = path.resolve(here, '..');
const home = process.env.HOME || process.env.USERPROFILE || os.homedir();

function isFile(candidate) {
  try {
    return fs.statSync(candidate).isFile();
  } catch {
    return false;
  }
}

function siblingCandidates() {
  return [path.resolve(skillRoot, '..', 'ayco-simplify', 'bin', 'ayco-simplify.mjs')];
}

function globalCandidates() {
  return [
    path.join(home, '.agents', 'skills', 'ayco-simplify', 'bin', 'ayco-simplify.mjs'),
    path.join(home, '.codex', 'skills', 'ayco-simplify', 'bin', 'ayco-simplify.mjs'),
    path.join(home, '.claude', 'skills', 'ayco-simplify', 'bin', 'ayco-simplify.mjs'),
    path.join(home, '.cursor', 'skills', 'ayco-simplify', 'bin', 'ayco-simplify.mjs'),
    path.join(home, '.config', 'devin', 'skills', 'ayco-simplify', 'bin', 'ayco-simplify.mjs'),
    path.join(home, '.gemini', 'config', 'skills', 'ayco-simplify', 'bin', 'ayco-simplify.mjs'),
    path.join(home, '.gemini', 'antigravity', 'skills', 'ayco-simplify', 'bin', 'ayco-simplify.mjs'),
  ];
}

function resolveCore() {
  const explicit = process.env.AYCO_SIMPLIFY_BIN;
  if (explicit && explicit.trim()) {
    const resolved = path.resolve(explicit);
    if (!isFile(resolved)) {
      return {
        error: `AYCO_SIMPLIFY_BIN points to a missing ayco-simplify CLI: ${resolved}`,
        searched: [resolved],
      };
    }
    return { core: resolved, searched: [resolved] };
  }
  const searched = [...siblingCandidates(), ...globalCandidates()];
  const core = searched.find(isFile);
  return core ? { core, searched } : { error: null, searched };
}

function missingCore({ error, searched }) {
  const message = error
    ? `${error}. Install the ayco-simplify core Skill or point AYCO_SIMPLIFY_BIN at its bin/ayco-simplify.mjs.`
    : 'The ayco-simplify core Skill was not found. Install it or point AYCO_SIMPLIFY_BIN at its bin/ayco-simplify.mjs.';
  const supportedFixes = [
    `choose your explicit --agent flag and scope at ${START_INSTALL_URL} (use --skill ayco-simplify to add the core Skill); inside agent sessions Skills CLI may skip prompts, so pass --global explicitly for global installs`,
    `project-scoped core install (run in the target repository; required for Devin on native Windows): ${PROJECT_INSTALL_COMMAND}`,
    `global core install (omit --global on native Windows for Devin): ${GLOBAL_INSTALL_COMMAND}`,
    'set AYCO_SIMPLIFY_BIN to the absolute path of ayco-simplify/bin/ayco-simplify.mjs, then rerun',
  ];
  if (wantsJson) {
    console.log(JSON.stringify({
      schemaVersion: 1,
      ok: false,
      command: 'ayco-simplify-pr',
      diagnostics: [{
        code: 'ayco-simplify-pr/core-skill-missing',
        severity: 'error',
        message,
        evidence: { searched },
        supportedFixes,
      }],
    }, null, 2));
  } else {
    console.error([
      `ayco-simplify-pr: ${message}`,
      '',
      `Choose your exact --agent flag and scope at ${START_INSTALL_URL} (with --skill ayco-simplify).`,
      'Inside agent sessions Skills CLI may skip prompts, so pass the matching scope explicitly:',
      '  Project install (run in the target repository; required for Devin on native Windows):',
      `    ${PROJECT_INSTALL_COMMAND}`,
      '  Global install (omit --global on native Windows for Devin):',
      `    ${GLOBAL_INSTALL_COMMAND}`,
      '',
      'Or point at an existing checkout or installation:',
      '  AYCO_SIMPLIFY_BIN=/absolute/path/to/ayco-simplify/bin/ayco-simplify.mjs ayco-simplify-pr <command>',
    ].join('\n'));
  }
  process.exitCode = 1;
}

const resolved = resolveCore();
if (!resolved.core) {
  missingCore(resolved);
} else {
  const result = spawnSync(process.execPath, [resolved.core, ...args], { stdio: 'inherit' });
  if (result.error) {
    console.error(`ayco-simplify-pr: could not start ${resolved.core}: ${result.error.message}`);
    process.exitCode = 1;
  } else {
    process.exitCode = result.status ?? 1;
  }
}
