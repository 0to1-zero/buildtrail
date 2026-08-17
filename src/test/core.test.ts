import test from "node:test";
import assert from "node:assert/strict";
import { auditPaths, exportDevlog, MAX_ENTRIES, normalizeEntries, normalizeOptional, sortEntries } from "../core";
import { JournalEntry } from "../model";

const later: JournalEntry = { id: "b", createdAt: "2026-08-16T12:00:00.000Z", reflection: "Fixed the layout", commit: "abc123" };
const earlier: JournalEntry = { id: "a", createdAt: "2026-08-15T12:00:00.000Z", reflection: "Built the timeline", evidencePath: "screenshots/one.png" };

test("sortEntries is chronological without mutating input", () => {
  const input = [later, earlier];
  assert.deepEqual(sortEntries(input).map((entry) => entry.id), ["a", "b"]);
  assert.deepEqual(input.map((entry) => entry.id), ["b", "a"]);
});

test("exportDevlog is deterministic, ordered, and editable Markdown", () => {
  const first = exportDevlog("Demo", [later, earlier]);
  const second = exportDevlog("Demo", [later, earlier]);
  assert.equal(first, second);
  assert.ok(first.indexOf(earlier.createdAt) < first.indexOf(later.createdAt));
  assert.match(first, /Review and edit this draft before publishing/);
  assert.match(first, /screenshots\/one\.png/);
});

test("empty export has a stable placeholder", () => {
  assert.match(exportDevlog("Demo", []), /No journal entries yet/);
});

test("export uses safe variable-length fences for references containing backticks", () => {
  const output = exportDevlog("Demo\nInjected heading", [{ ...later, commit: "run `build` now", evidencePath: "``clip``" }]);
  assert.match(output, /^# Demo Injected heading Devlog/m);
  assert.match(output, /Commit: ``run `build` now``/);
  assert.match(output, /Evidence: ``` ``clip`` ```/);
});

test("normalizeEntries rejects malformed data and enforces caps", () => {
  const valid = { id: "id", createdAt: "2026-08-16T12:00:00Z", reflection: " work ", commit: " hash " };
  assert.deepEqual(normalizeEntries([null, {}, valid]), [{ id: "id", createdAt: "2026-08-16T12:00:00.000Z", reflection: "work", commit: "hash", evidencePath: undefined }]);
  assert.equal(normalizeEntries(Array.from({ length: MAX_ENTRIES + 10 }, (_, index) => ({ ...valid, id: String(index) }))).length, MAX_ENTRIES);
  assert.deepEqual(normalizeEntries("not an array"), []);
});

test("normalizeOptional trims values and removes blanks", () => {
  assert.equal(normalizeOptional("  hash  "), "hash");
  assert.equal(normalizeOptional("   "), undefined);
});

test("audit detects common ship assets case-insensitively", () => {
  const report = auditPaths(["README.md", "LICENSE", "public/demo.gif", "docs/Screenshots/home.png", "CHANGELOG.md"]);
  assert.equal(report.ready, 5);
  assert.ok(report.items.every((item) => item.ready));
});

test("audit reports all missing assets", () => {
  const report = auditPaths(["src/index.ts"]);
  assert.equal(report.ready, 0);
  assert.equal(report.total, 5);
});
