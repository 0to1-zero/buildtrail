export interface JournalEntry {
  id: string;
  createdAt: string;
  reflection: string;
  commit?: string;
  evidencePath?: string;
}

export interface ReadinessItem {
  key: "readme" | "license" | "demo" | "screenshots" | "releaseDocs";
  label: string;
  ready: boolean;
  detail: string;
}

export interface ReadinessReport {
  ready: number;
  total: number;
  items: ReadinessItem[];
}
