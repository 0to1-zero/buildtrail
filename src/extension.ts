import * as vscode from "vscode";
import * as path from "node:path";
import { randomBytes, randomUUID } from "node:crypto";
import { auditPaths, exportDevlog, MAX_REFERENCE_LENGTH, MAX_REFLECTION_LENGTH, normalizeOptional } from "./core";
import { JournalStore } from "./storage";
import { timelineHtml } from "./webview";

async function addEntry(store: JournalStore): Promise<void> {
  const reflection = await vscode.window.showInputBox({
    title: "BuildTrail · Add journal entry",
    prompt: "What changed, what was challenging, and what did you learn?",
    placeHolder: "Describe your real work in your own words",
    validateInput: (value) => !value.trim() ? "A reflection is required." : value.length > MAX_REFLECTION_LENGTH ? `Keep reflections under ${MAX_REFLECTION_LENGTH} characters.` : undefined
  });
  if (reflection === undefined) return;
  const commit = await vscode.window.showInputBox({
    title: "BuildTrail · Optional commit",
    prompt: "Add a commit hash or reference, or leave blank.",
    validateInput: (value) => value.length > MAX_REFERENCE_LENGTH ? `Keep references under ${MAX_REFERENCE_LENGTH} characters.` : undefined
  });
  if (commit === undefined) return;
  const evidencePath = await vscode.window.showInputBox({
    title: "BuildTrail · Optional evidence",
    prompt: "Add a workspace-relative screenshot or clip path, or leave blank.",
    placeHolder: "screenshots/timeline.png",
    validateInput: (value) => value.length > MAX_REFERENCE_LENGTH ? `Keep paths under ${MAX_REFERENCE_LENGTH} characters.` : undefined
  });
  if (evidencePath === undefined) return;

  await store.add({
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    reflection: reflection.trim(),
    commit: normalizeOptional(commit),
    evidencePath: normalizeOptional(evidencePath)
  });
  void vscode.window.showInformationMessage("BuildTrail saved this entry locally for the current workspace.");
}

function workspaceName(): string {
  return vscode.workspace.name ?? vscode.workspace.workspaceFolders?.[0]?.name ?? "Project";
}

async function exportMarkdown(store: JournalStore): Promise<void> {
  const target = await vscode.window.showSaveDialog({
    defaultUri: vscode.workspace.workspaceFolders?.[0]
      ? vscode.Uri.joinPath(vscode.workspace.workspaceFolders[0].uri, "DEVLOG.md")
      : undefined,
    filters: { Markdown: ["md"] },
    saveLabel: "Export editable devlog"
  });
  if (!target) return;
  await vscode.workspace.fs.writeFile(target, Buffer.from(exportDevlog(workspaceName(), store.getAll()), "utf8"));
  const document = await vscode.workspace.openTextDocument(target);
  await vscode.window.showTextDocument(document);
  void vscode.window.showInformationMessage("Devlog draft exported. Review and edit it before publishing.");
}

async function auditReadiness(output: vscode.OutputChannel): Promise<void> {
  if (!vscode.workspace.workspaceFolders?.length) {
    void vscode.window.showWarningMessage("Open a workspace folder before running the ship-readiness audit.");
    return;
  }
  const uris = await vscode.workspace.findFiles("**/*", "**/{node_modules,.git,dist,out,build}/**", 5000);
  const paths = uris.map((uri) => {
    const folder = vscode.workspace.getWorkspaceFolder(uri);
    return folder ? path.relative(folder.uri.fsPath, uri.fsPath) : uri.fsPath;
  });
  const report = auditPaths(paths);
  const detail = report.items.map((item) => `${item.ready ? "$(check)" : "$(circle-slash)"} ${item.label}: ${item.detail}`).join("\n");
  output.clear();
  output.appendLine(`Ship readiness: ${report.ready}/${report.total}`);
  for (const item of report.items) output.appendLine(`${item.ready ? "PASS" : "TODO"}  ${item.label} — ${item.detail}`);
  output.show(true);
  void vscode.window.showInformationMessage(`BuildTrail readiness: ${report.ready}/${report.total}`, { modal: true, detail });
}

export function activate(context: vscode.ExtensionContext): void {
  const store = new JournalStore(context.workspaceState);
  const readinessOutput = vscode.window.createOutputChannel("BuildTrail Ship Readiness");
  context.subscriptions.push(
    readinessOutput,
    vscode.commands.registerCommand("buildtrail.addEntry", () => addEntry(store)),
    vscode.commands.registerCommand("buildtrail.showTimeline", () => {
      const panel = vscode.window.createWebviewPanel("buildtrail.timeline", "BuildTrail Timeline", vscode.ViewColumn.One, { enableScripts: false });
      panel.webview.html = timelineHtml(store.getAll(), randomBytes(16).toString("hex"));
    }),
    vscode.commands.registerCommand("buildtrail.exportDevlog", () => exportMarkdown(store)),
    vscode.commands.registerCommand("buildtrail.auditReadiness", () => auditReadiness(readinessOutput))
  );
}

export function deactivate(): void {}
