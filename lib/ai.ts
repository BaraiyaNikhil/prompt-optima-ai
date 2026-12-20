import type {
  AiChatMessage,
  AiCompletionRequest,
  AiCompletionResult,
  AiProvider,
  OpenAiCompatibleResponse,
} from "@/types/ai";

const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";
const NVIDIA_API_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const REQUEST_TIMEOUT_MS = 25_000;
const OPENROUTER_ROUTER_MODEL = "openrouter/free";

/**
 * Primary OpenRouter free-tier fallback chain (OpenRouter enforces <= 3 items).
 * All models support `response_format`, ending with `openrouter/free` so
 * requests keep routing automatically even if individual `:free` slugs rotate.
 */
export const OPENROUTER_FREE_MODELS = [
  "google/gemma-4-31b-it:free",
  "nvidia/nemotron-3.5-super-vl:free",
  OPENROUTER_ROUTER_MODEL,
] as const;

/**
 * Backup NVIDIA NIM models (used via `NVIDIA_API_KEY`) when OpenRouter is
 * unavailable, rate-limited, or fails to return valid JSON.
 */
export const NVIDIA_BACKUP_MODELS = [
  "qwen/qwen4-35b-a3b",
  "nvidia/nemotron-3.5-lightning-30b-a3b",
  "nvidia/nemotron-3.5-super-vl-120b-a12b",
  "moonshotai/kimi-k3.1-pro",
  "google/gemma-3-12b-it",
] as const;

export class AiProviderError extends Error {
  readonly status: number;
  readonly details: string;

  constructor(message: string, status = 502, details = "") {
    super(message);
    this.name = "AiProviderError";
    this.status = status;
    this.details = details || message;
  }
}

/**
 * Extracts and parses a JSON object from an LLM text response, stripping
 * reasoning `<think>` blocks or surrounding prose/markdown fences if present.
 */
function parseJsonFromContent<T>(
  rawContent: string,
  validateJson?: (parsed: Record<string, unknown>) => boolean
): T {
  let cleaned = rawContent.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const closingThinkIdx = cleaned.toLowerCase().indexOf("</think>");
  if (closingThinkIdx !== -1) {
    cleaned = cleaned.slice(closingThinkIdx + "</think>".length).trim();
  }
  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    throw new Error("Response did not contain a JSON object");
  }

  const candidate = cleaned.substring(firstBrace, lastBrace + 1);
  const parsed: unknown = JSON.parse(candidate);

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Parsed JSON payload is not an object");
  }

  const record = parsed as Record<string, unknown>;
  if (validateJson && !validateJson(record)) {
    throw new Error("Parsed JSON payload failed structural validation");
  }

  return record as T;
}

function isResponseFormatRejection(status: number, errorText: string): boolean {
  if (status !== 400 && status !== 422) {
    return false;
  }
  const normalized = errorText.toLowerCase();
  return (
    normalized.includes("response_format") ||
    normalized.includes("json_object") ||
    normalized.includes("structured_output")
  );
}

interface ProviderCallConfig {
  provider: AiProvider;
  url: string;
  headers: Record<string, string>;
  buildBody: (useJsonMode: boolean) => Record<string, unknown>;
  fallbackModelName: string;
}

async function executeCompletionRequest<T>(
  config: ProviderCallConfig,
  validateJson?: (parsed: Record<string, unknown>) => boolean
): Promise<AiCompletionResult<T>> {
  const sendRequest = async (useJsonMode: boolean): Promise<Response> => {
    return fetch(config.url, {
      method: "POST",
      headers: config.headers,
      body: JSON.stringify(config.buildBody(useJsonMode)),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  };

  let response = await sendRequest(true);
  if (!response.ok) {
    const firstErrorText = await response.text();
    if (isResponseFormatRejection(response.status, firstErrorText)) {
      response = await sendRequest(false);
    } else {
      throw new AiProviderError(
        `${config.provider} request failed`,
        response.status,
        firstErrorText
      );
    }
  }

  if (!response.ok) {
    const errText = await response.text();
    throw new AiProviderError(
      `${config.provider} request failed`,
      response.status,
      errText
    );
  }

  const payload = (await response.json()) as OpenAiCompatibleResponse;
  const rawContent = payload.choices?.[0]?.message?.content ?? "";
  if (!rawContent.trim()) {
    throw new AiProviderError(
      `${config.provider} returned an empty completion`,
      502
    );
  }

  let data: T;
  try {
    data = parseJsonFromContent<T>(rawContent, validateJson);
  } catch (err: unknown) {
    const reason = err instanceof Error ? err.message : "Invalid JSON";
    throw new AiProviderError(
      `${config.provider} returned invalid JSON: ${reason}`,
      502,
      rawContent
    );
  }

  const tokenUsage =
    typeof payload.usage?.total_tokens === "number"
      ? payload.usage.total_tokens
      : rawContent.length;

  return {
    data,
    rawContent,
    tokenUsage,
    provider: config.provider,
    model: payload.model || config.fallbackModelName,
  };
}

async function callOpenRouter<T>(
  apiKey: string,
  messages: AiChatMessage[],
  temperature: number | undefined,
  maxTokens: number | undefined,
  validateJson?: (parsed: Record<string, unknown>) => boolean
): Promise<AiCompletionResult<T>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${apiKey}`,
    "HTTP-Referer":
      process.env.NEXT_PUBLIC_BASE_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      "http://localhost:3000",
    "X-Title": "PromptOptimaAI",
    "X-OpenRouter-Cache": "true",
  };

  try {
    return await executeCompletionRequest<T>(
      {
        provider: "openrouter",
        url: OPENROUTER_API_URL,
        headers,
        buildBody: (useJsonMode) => ({
          models: [...OPENROUTER_FREE_MODELS],
          messages,
          ...(temperature !== undefined ? { temperature } : {}),
          ...(maxTokens !== undefined ? { max_tokens: maxTokens } : {}),
          ...(useJsonMode ? { response_format: { type: "json_object" } } : {}),
        }),
        fallbackModelName: OPENROUTER_FREE_MODELS[0],
      },
      validateJson
    );
  } catch (err: unknown) {
    // If any slug in the models array rotated out or errored, try the standalone router directly.
    if (err instanceof AiProviderError && err.status === 429) {
      throw err;
    }
    return executeCompletionRequest<T>(
      {
        provider: "openrouter",
        url: OPENROUTER_API_URL,
        headers,
        buildBody: (useJsonMode) => ({
          model: OPENROUTER_ROUTER_MODEL,
          messages,
          ...(temperature !== undefined ? { temperature } : {}),
          ...(maxTokens !== undefined ? { max_tokens: maxTokens } : {}),
          ...(useJsonMode ? { response_format: { type: "json_object" } } : {}),
        }),
        fallbackModelName: OPENROUTER_ROUTER_MODEL,
      },
      validateJson
    );
  }
}

async function callNvidiaNim<T>(
  apiKey: string,
  messages: AiChatMessage[],
  temperature: number | undefined,
  maxTokens: number | undefined,
  validateJson?: (parsed: Record<string, unknown>) => boolean
): Promise<AiCompletionResult<T>> {
  let lastError: AiProviderError | null = null;

  for (const model of NVIDIA_BACKUP_MODELS) {
    try {
      return await executeCompletionRequest<T>(
        {
          provider: "nvidia",
          url: NVIDIA_API_URL,
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          buildBody: (useJsonMode) => ({
            model,
            messages,
            temperature: temperature ?? 0.4,
            max_tokens: maxTokens ?? 4096,
            ...(useJsonMode
              ? { response_format: { type: "json_object" } }
              : {}),
          }),
          fallbackModelName: model,
        },
        validateJson
      );
    } catch (err: unknown) {
      lastError =
        err instanceof AiProviderError
          ? err
          : new AiProviderError(
              err instanceof Error ? err.message : "NVIDIA NIM request failed",
              502
            );
      console.warn(
        `[AI] NVIDIA backup model "${model}" failed (${lastError.status}): ${lastError.message}`
      );
    }
  }

  throw (
    lastError ?? new AiProviderError("All NVIDIA NIM backup models failed", 502)
  );
}

/**
 * Generates a structured JSON completion using OpenRouter free models as
 * primary and NVIDIA NIM (`NVIDIA_API_KEY`) as automatic backup.
 */
export async function generateJsonCompletion<T = Record<string, unknown>>(
  request: AiCompletionRequest
): Promise<AiCompletionResult<T>> {
  const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
  const nvidiaKey = process.env.NVIDIA_API_KEY?.trim();

  if (!openRouterKey && !nvidiaKey) {
    throw new AiProviderError(
      "No AI provider API key is configured. Set OPENROUTER_API_KEY or NVIDIA_API_KEY.",
      500
    );
  }

  let primaryError: AiProviderError | null = null;

  if (openRouterKey) {
    try {
      return await callOpenRouter<T>(
        openRouterKey,
        request.messages,
        request.temperature,
        request.maxTokens,
        request.validateJson
      );
    } catch (err: unknown) {
      primaryError =
        err instanceof AiProviderError
          ? err
          : new AiProviderError(
              err instanceof Error ? err.message : "OpenRouter request failed",
              502
            );
      console.warn(
        `[AI] OpenRouter primary failed (${primaryError.status}): ${primaryError.message}`
      );
    }
  }

  if (nvidiaKey) {
    try {
      return await callNvidiaNim<T>(
        nvidiaKey,
        request.messages,
        request.temperature,
        request.maxTokens,
        request.validateJson
      );
    } catch (err: unknown) {
      const backupError =
        err instanceof AiProviderError
          ? err
          : new AiProviderError(
              err instanceof Error ? err.message : "NVIDIA NIM request failed",
              502
            );
      throw new AiProviderError(
        "Failed to connect to AI model",
        backupError.status,
        primaryError
          ? `OpenRouter: ${primaryError.details} | NVIDIA: ${backupError.details}`
          : backupError.details
      );
    }
  }

  throw (
    primaryError ?? new AiProviderError("Failed to connect to AI model", 502)
  );
}
