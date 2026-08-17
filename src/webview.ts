import { JournalEntry } from "./model";
import { sortEntries } from "./core";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  })[character] ?? character);
}

export function timelineHtml(entries: readonly JournalEntry[], nonce: string): string {
  const cards = sortEntries(entries).reverse().map((entry) => `
    <article class="entry">
      <time>${escapeHtml(entry.createdAt)}</time>
      <p>${escapeHtml(entry.reflection).replace(/\n/g, "<br>")}</p>
      ${entry.commit ? `<div><strong>Commit:</strong> <code>${escapeHtml(entry.commit)}</code></div>` : ""}
      ${entry.evidencePath ? `<div><strong>Evidence:</strong> <code>${escapeHtml(entry.evidencePath)}</code></div>` : ""}
    </article>`).join("");

  return `<!doctype html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'nonce-${nonce}';">
<title>BuildTrail Timeline</title>
<style nonce="${nonce}">
body{font-family:var(--vscode-font-family);color:var(--vscode-foreground);max-width:780px;margin:0 auto;padding:28px}
h1{margin-bottom:6px}.hint{color:var(--vscode-descriptionForeground);margin-bottom:28px}
.entry{border-left:4px solid var(--vscode-focusBorder);background:var(--vscode-editor-background);padding:16px 18px;margin:0 0 18px;border-radius:4px}
time{color:var(--vscode-descriptionForeground);font-size:.9rem}p{white-space:normal;line-height:1.5}code{overflow-wrap:anywhere}
</style></head><body><h1>BuildTrail</h1><p class="hint">Local journal timeline · ${entries.length} ${entries.length === 1 ? "entry" : "entries"}</p>
${cards || "<p>No entries yet. Run <strong>BuildTrail: Add Journal Entry</strong> to begin.</p>"}
</body></html>`;
}
