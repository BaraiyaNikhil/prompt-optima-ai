export type AiProvider = "openrouter" | "nvidia";

export interface AiChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface AiCompletionRequest {
  messages: AiChatMessage[];
  temperature?: number;
  maxTokens?: number;
  /** Optional structural check on parsed JSON before accepting a provider response. */
  validateJson?: (parsed: Record<string, unknown>) => boolean;
}

export interface AiCompletionResult<T = Record<string, unknown>> {
  data: T;
  rawContent: string;
  tokenUsage: number;
  provider: AiProvider;
  model: string;
}

export interface OpenAiCompatibleChoice {
  message?: {
    content?: string | null;
  };
}

export interface OpenAiCompatibleResponse {
  id?: string;
  model?: string;
  choices?: OpenAiCompatibleChoice[];
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
}
