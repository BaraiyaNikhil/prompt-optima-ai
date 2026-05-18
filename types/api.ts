export interface BudgetEntry {
  remaining: number;
  date: string;
}

export interface ClarifyRequest {
  raw_input: string;
  output_type: string;
  target_model: string;
}

export interface ClarifyQuestion {
  id: number;
  question: string;
  type: "critical" | "high" | "medium";
  suggestions: string[];
}

export interface ClarifyResponse {
  need_more_info?: boolean;
  question_count?: number;
  questions?: ClarifyQuestion[];
}

/** Context carried from SetupPanel → page → QuestionsPanel */
export interface SetupContext {
  raw_input: string;
  output_type: string;
  target_model: string;
}

/** Payload sent to /api/optimize */
export interface OptimizeRequest {
  raw_input: string;
  output_type: string;
  target_model: string;
  clarifications: Array<{ question: string; answer: string }>;
  is_multi: boolean[]; // true if question[i] had ≥2 total answers (chips + custom)
}

/** Response from /api/optimize (PromptCompiler output) */
export interface OptimizeResponse {
  optimized_prompt: string;
  improvements_made: Array<{ name: string; reason: string }>;
  remaining?: number; // tokens left after this call
}
