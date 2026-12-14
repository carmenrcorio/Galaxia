/**
 * Apply approved sign-pair rows from docs/readings-review/sign-pairs-batch-NN.md
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { extractFieldLine, escapeTsString, isApproved } from "./readings-apply-lib.mjs";

export const SIGN_PAIRS_ENTRIES_PATH = "apps/web/content/sign-pairs/entries.ts";

const ZODIAC_SIGNS = [
  "Aries",
  "Taurus",
  "Gemini",
  "Cancer",
  "Leo",
  "Virgo",
  "Libra",
  "Scorpio",
  "Sagittarius",
  "Capricorn",
  "Aquarius",
  "Pisces",
];

const SIGN_PAIR_TYPES = ["love", "friendship", "family", "work", "friction"];

/** @param {string} signA @param {string} signB */
function canonicalPairSlug(signA, signB) {
  const lower = ZODIAC_SIGNS.map((s) => s.toLowerCase());
  const i = lower.indexOf(signA.toLowerCase());
  const j = lower.indexOf(signB.toLowerCase());
  const [first, second] = i <= j ? [signA, signB] : [signB, signA];
  return `${first.toLowerCase()}-${second.toLowerCase()}`;
}

export function allSignPairEntryKeys() {
  /** @type {string[]} */
  const keys = [];
  for (let i = 0; i < ZODIAC_SIGNS.length; i++) {
    for (let j = i; j < ZODIAC_SIGNS.length; j++) {
      const slug = canonicalPairSlug(ZODIAC_SIGNS[i], ZODIAC_SIGNS[j]);
      for (const type of SIGN_PAIR_TYPES) {
        keys.push(`${slug}:${type}`);
      }
    }
  }
  return keys;
}

const EMPTY_UNAPPROVED = {
  approved: false,
  looksLike: "",
  flows: "",
  catches: "",
  tryTonight: "",
};

/** @param {string} md */
export function isSignPairsBatchFile(md, batchPath = "") {
  if (batchPath.includes("sign-pairs-batch")) return true;
  return /^### SP-\d+/m.test(md);
}

/** @param {string} md */
export function parseSignPairsBatch(md) {
  /** @type {Array<{ id: string, cell: string, looksLike: string, flows: string, catches: string, tryTonight: string, approve: string }>} */
  const rows = [];
  const chunks = md.split(/^### /m).slice(1);
  for (const chunk of chunks) {
    const headerLine = chunk.split("\n")[0] ?? "";
    const idMatch = headerLine.match(/^(SP-\d+)/);
    const cellMatch = headerLine.match(/·\s*`([^`]+)`/);
    if (!idMatch || !cellMatch) continue;
    const looksLike = extractFieldLine(chunk, "Looks like");
    const flows = extractFieldLine(chunk, "Flows");
    const catches = extractFieldLine(chunk, "Catches");
    const tryTonight = extractFieldLine(chunk, "Try tonight");
    const approve = extractFieldLine(chunk, "Approve");
    if (!looksLike || !flows || !catches || !tryTonight) continue;
    rows.push({
      id: idMatch[1],
      cell: cellMatch[1],
      looksLike,
      flows,
      catches,
      tryTonight,
      approve,
    });
  }
  return rows;
}

/** @param {string} body @param {string} field */
function readStringField(body, field) {
  const re = new RegExp(`${field}:\\s*"((?:\\\\.|[^"\\\\])*)"`, "s");
  const m = body.match(re);
  if (!m) return "";
  return m[1].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
}

/** @param {string} text @param {number} braceOpenIdx */
function extractBalancedBodyFrom(text, braceOpenIdx) {
  if (text[braceOpenIdx] !== "{") return "";
  let depth = 0;
  for (let i = braceOpenIdx; i < text.length; i++) {
    const c = text[i];
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return text.slice(braceOpenIdx + 1, i);
    }
  }
  return "";
}

/** @param {string} src */
export function parseExistingSignPairEntries(src) {
  /** @type {Map<string, { approved: boolean, looksLike: string, flows: string, catches: string, tryTonight: string }>} */
  const map = new Map();
  const keyRe = /"([^"]+)":\s*\{/g;
  let m;
  while ((m = keyRe.exec(src)) !== null) {
    const key = m[1];
    if (!key.includes(":")) continue;
    const bodyStart = m.index + m[0].length - 1;
    const body = extractBalancedBodyFrom(src, bodyStart);
    if (!body) continue;
    const approved = /approved:\s*true/.test(body);
    map.set(key, {
      approved,
      looksLike: readStringField(body, "looksLike"),
      flows: readStringField(body, "flows"),
      catches: readStringField(body, "catches"),
      tryTonight: readStringField(body, "tryTonight"),
    });
  }
  return map;
}

/**
 * @param {Map<string, { approved: boolean, looksLike: string, flows: string, catches: string, tryTonight: string }>} merged
 */
export function buildSignPairsEntriesFile(merged) {
  const keys = [...merged.keys()].sort();
  const lines = [
    'import type { SignPairEntryRecord } from "../../lib/sign-pairs/types";',
    "",
    "/**",
    " * Sign-pair reading copy. Only rows with `approved: true` render on the site.",
    " * Updated by `pnpm readings:apply docs/readings-review/sign-pairs-batch-NN.md`.",
    " */",
    "export const SIGN_PAIR_ENTRIES: SignPairEntryRecord = {",
  ];
  for (const key of keys) {
    const row = merged.get(key);
    if (!row) continue;
    lines.push(`  "${key}": {`);
    lines.push(`    approved: ${row.approved ? "true" : "false"},`);
    lines.push(`    looksLike: "${escapeTsString(row.looksLike)}",`);
    lines.push(`    flows: "${escapeTsString(row.flows)}",`);
    lines.push(`    catches: "${escapeTsString(row.catches)}",`);
    lines.push(`    tryTonight: "${escapeTsString(row.tryTonight)}",`);
    lines.push("  },");
  }
  lines.push("};", "");
  return lines.join("\n");
}

/**
 * @param {string} repoRoot
 * @param {ReturnType<typeof parseSignPairsBatch>} approvedRows
 * @param {{ dryRun?: boolean }} opts
 */
export function applySignPairReadings(repoRoot, approvedRows, opts = {}) {
  const path = join(repoRoot, SIGN_PAIRS_ENTRIES_PATH);
  const existing = parseExistingSignPairEntries(readFileSync(path, "utf8"));
  /** @type {Map<string, { approved: boolean, looksLike: string, flows: string, catches: string, tryTonight: string }>} */
  const merged = new Map();
  for (const key of allSignPairEntryKeys()) {
    const prev = existing.get(key);
    merged.set(key, prev ? { ...prev } : { ...EMPTY_UNAPPROVED });
  }

  let added = 0;
  let updated = 0;
  let unchanged = 0;
  for (const row of approvedRows) {
    const next = {
      approved: true,
      looksLike: row.looksLike,
      flows: row.flows,
      catches: row.catches,
      tryTonight: row.tryTonight,
    };
    const prev = merged.get(row.cell);
    if (!prev) {
      throw new Error(`Unknown cell key ${row.cell}`);
    }
    const wasEmpty = !prev.approved && !prev.looksLike;
    if (
      prev.approved === next.approved &&
      prev.looksLike === next.looksLike &&
      prev.flows === next.flows &&
      prev.catches === next.catches &&
      prev.tryTonight === next.tryTonight
    ) {
      unchanged++;
    } else if (wasEmpty || !prev.approved) {
      added++;
      merged.set(row.cell, next);
    } else {
      updated++;
      merged.set(row.cell, next);
    }
  }

  const approvedCount = [...merged.values()].filter((r) => r.approved).length;
  const nextFile = buildSignPairsEntriesFile(merged);
  if (!opts.dryRun) {
    writeFileSync(join(repoRoot, SIGN_PAIRS_ENTRIES_PATH), nextFile);
  }
  return {
    added,
    updated,
    unchanged,
    totalMerged: merged.size,
    approvedCount,
    nextFile,
  };
}