import Dexie, { type EntityTable } from "dexie";
import type { HistoryRecord } from "@/types/db";

class PromptHistoryDB extends Dexie {
  history!: EntityTable<HistoryRecord, "id">;

  constructor() {
    super("PromptOptimaHistory");
    this.version(1).stores({
      // ++id → auto-increment PK
      // createdAt → indexed for ordering
      history: "++id, createdAt",
    });
  }
}

export const db = new PromptHistoryDB();
