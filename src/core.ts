import { JournalEntry, ReadinessReport } from "./model";

export const MAX_ENTRIES = 500;
export const MAX_REFLECTION_LENGTH = 4000;
export const MAX_REFERENCE_LENGTH = 500;

export function normalizeOptional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

export function sortEntries(entries: readonly JournalEntry[]): JournalEntry[] {
  return [...entries].sort((a, b) =>
    a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id)
  );
}

function markdownText(value: string): string {
  return value.replace(/\r\n?/g, "\n").trim();
}

function inlineCode(value: string): string {
  const text = markdownText(value);
  const longestRun = Math.max(0, ...[...text.matchAll(/`+/g)].map((match) => match[0].length));
  const fence = "`".repeat(longestRun + 1);
  const content = text.startsWith("`") || text.endsWith("`") ? ` ${text} ` : text;
  return `${fence}${content}${fence}`;
}

export function normalizeEntries(value: unknown): JournalEntry[] {
  if (!Array.isArray(value)) return [];
  const entries: JournalEntry[] = [];
  for (const candidate of value) {
    if (entries.length >= MAX_ENTRIES || !candidate || typeof candidate !== "object") continue;
    const item = candidate as Record<string, unknown>;
    if (typeof item.id !== "string" || !item.id.trim() || typeof item.createdAt !== "string" || Number.isNaN(Date.parse(item.createdAt))) continue;
    if (typeof item.reflection !== "string" || !item.reflection.trim()) continue;
    const optional = (field: unknown): string | undefined =>
      typeof field === "string" ? normalizeOptional(field)?.slice(0, MAX_REFERENCE_LENGTH) : undefined;
    entries.push({
      id: item.id.trim().slice(0, 200),
      createdAt: new Date(item.createdAt).toISOString(),
      reflection: item.reflection.trim().slice(0, MAX_REFLECTION_LENGTH),
      commit: optional(item.commit),
      evidencePath: optional(item.evidencePath)
    });
  }
  return entries;
}

export function exportDevlog(projectName: string, entries: readonly JournalEntry[]): string {
  const title = markdownText(projectName).replace(/\s+/g, " ") || "Project";
  const sorted = sortEntries(entries);
  const lines = [
    `# ${title} Devlog`,
    "",
    "> Exported by BuildTrail. Review and edit this draft before publishing.",
    ""
  ];

  if (sorted.length === 0) {
    lines.push("_No journal entries yet._", "");
    return lines.join("\n");
  }

  for (const entry of sorted) {
    lines.push(`## ${entry.createdAt}`, "", markdownText(entry.reflection), "");
    if (entry.commit) {
      lines.push(`- Commit: ${inlineCode(entry.commit)}`);
    }
    if (entry.evidencePath) {
      lines.push(`- Evidence: ${inlineCode(entry.evidencePath)}`);
    }
    if (entry.commit || entry.evidencePath) {
      lines.push("");
    }
  }

  return lines.join("\n");
}

export function auditPaths(paths: readonly string[]): ReadinessReport {
  const files = new Set(paths.map((path) => path.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase()));
  const names = [...files];
  const has = (pattern: RegExp) => names.some((name) => pattern.test(name));
  const definitions = [
    ["readme", "README", has(/(^|\/)readme(?:\.[^/]+)?$/), "Add a README with setup and usage instructions."],
    ["license", "License", has(/(^|\/)(license|copying)(?:\.[^/]+)?$/), "Add an open-source license file."],
    ["demo", "Demo", has(/(^|\/)(demo|preview)(?:[./_-]|$)/), "Add a demo or preview asset/page."],
    ["screenshots", "Screenshots", has(/(^|\/)(screenshots?|images?)(\/|[._-])/), "Add screenshots in a clearly named folder or file."],
    ["releaseDocs", "Release notes", has(/(^|\/)(changelog|releases?|release-notes)(?:[./_-]|$)/), "Add a changelog or release notes."],
  ] as const;
  const items = definitions.map(([key, label, ready, missing]) => ({
    key,
    label,
    ready,
    detail: ready ? "Found in the workspace." : missing
  }));
  return { ready: items.filter((item) => item.ready).length, total: items.length, items };
}
