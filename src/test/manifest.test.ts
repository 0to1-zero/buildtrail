import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(__dirname, "../..");
const manifest = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")) as {
  main: string;
  license: string;
  contributes: { commands: Array<{ command: string }> };
};

test("manifest exposes the four BuildTrail commands", () => {
  const commands = manifest.contributes.commands.map((item) => item.command).sort();
  assert.deepEqual(commands, [
    "buildtrail.addEntry",
    "buildtrail.auditReadiness",
    "buildtrail.exportDevlog",
    "buildtrail.showTimeline"
  ]);
  assert.equal(manifest.main, "./dist/extension.js");
  assert.equal(manifest.license, "MIT");
});

test("documentation contains privacy and AI-assistance disclosures", () => {
  const readme = readFileSync(resolve(root, "README.md"), "utf8");
  const privacy = readFileSync(resolve(root, "PRIVACY.md"), "utf8");
  assert.match(readme, /AI assistance disclosure/i);
  assert.match(readme, /never posts on your behalf/i);
  assert.match(privacy, /no analytics, telemetry, accounts, network requests/i);
  assert.match(privacy, /OpenAI Codex/i);
});
