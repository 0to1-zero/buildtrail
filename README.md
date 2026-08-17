# BuildTrail

BuildTrail is a local-first VS Code extension for keeping an honest visual project journal. It records manual reflections, optional commit references, and optional evidence paths; displays them as a timeline; exports a deterministic, editable Markdown devlog draft; and checks common ship-readiness files.

BuildTrail never posts on your behalf and does not claim that a draft is finished work.

## Commands

- **BuildTrail: Add Journal Entry** — record a reflection and optional commit/evidence path.
- **BuildTrail: Show Timeline** — view the current workspace's entries.
- **BuildTrail: Export Devlog Markdown** — choose where to save an editable `DEVLOG.md` draft.
- **BuildTrail: Audit Ship Readiness** — check for README, license, demo, screenshots, and release notes.

Open the Command Palette (`Cmd/Ctrl+Shift+P`) to run a command.

## Local development

Requires Node.js 20 or newer.

```sh
npm install
npm test
npm run package
```

Press `F5` in VS Code to launch an Extension Development Host. Journal data is scoped to the open VS Code workspace.

## Privacy

Journal entries are stored only in VS Code's local `workspaceState`. BuildTrail has no analytics, telemetry, accounts, network requests, cloud sync, or automatic publishing. Export occurs only after you choose a local destination. Evidence is stored as a path reference; BuildTrail does not upload or copy the referenced file.

Removing the extension may not immediately remove data retained by VS Code. Use VS Code's profile/storage controls if you need to clear extension state.

## AI assistance disclosure

The initial v0.1 implementation was developed with assistance from OpenAI Codex. AI-assisted code and text must be reviewed, understood, tested, and adapted by a human before submission or publication. BuildTrail does not generate achievements, fabricate activity, or submit content to Stardance or any other service.

## Limits

- The readiness audit checks file names and locations, not the quality or truthfulness of their contents.
- Git commits are optional references entered by the user; v0.1 does not inspect Git history.
- Evidence paths are displayed as text and are not uploaded or embedded.

## License

MIT © 2026 BuildTrail contributors
