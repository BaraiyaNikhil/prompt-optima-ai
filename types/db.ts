export interface HistoryRecord {
  id?: number;
  title: string;
  optimizedPrompt: string;
  targetModel: string;
  outputType: string;
  createdAt: number; // Unix ms timestamp
}
