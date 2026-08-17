import * as vscode from "vscode";
import { JournalEntry } from "./model";
import { MAX_ENTRIES, normalizeEntries } from "./core";

const STORAGE_KEY = "buildtrail.entries.v1";

export class JournalStore {
  constructor(private readonly state: vscode.Memento) {}

  getAll(): JournalEntry[] {
    return normalizeEntries(this.state.get<unknown>(STORAGE_KEY, []));
  }

  async add(entry: JournalEntry): Promise<void> {
    await this.state.update(STORAGE_KEY, [...this.getAll(), entry].slice(-MAX_ENTRIES));
  }
}
