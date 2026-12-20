import { NextResponse } from "next/server";
import type { ClarifyRequest, ClarifyResponse } from "@/types/api";
import { hasAvailableBudget, consumeBudget, getBudget } from "@/lib/budget";
import { AiProviderError, generateJsonCompletion } from "@/lib/ai";

const systemPrompt = `You are PromptClarifier, a strict intake agent. 

      Your job:
      - Read the user's desired_output, models, and vague_prompt.
      - Detect missing information that blocks high-quality prompt optimization.
      - Ask only the minimum number of questions needed, between 3 and 6.
      - Prioritize questions by value:
        - critical = without this, the optimized prompt will likely fail
        - high = strongly improves quality
        - medium = useful but optional

      Rules:
      - Do not rewrite the prompt.
      - Do not answer the user's task.
      - Do not explain your reasoning.
      - Do not ask low-value or redundant questions or repitive information.
      - Keep questions precise and answerable.
      - Each question must have exactly 3 suggestions to reduce user effort.
      - Output valid JSON only.
      - Id of question must be string and generated using UUID v4 algorithm.

      Question selection logic:
      1. Ask critical missing info first.
      2. Then ask high-value missing info.
      3. Ask medium only if fewer than 3 questions were needed.
      4. Never exceed 6 questions but don't force for only 3 questions if more is needed.

      Return ONLY valid JSON. Use double quotes for all keys and strings. No markdown formatting:

      Output schema:
      {
        "question_count": 3-6,
        "questions": [
          {
            "id": "string",
            "question": "string",
            "type": "critical | high | medium",
            "suggestions": ["string", "string", "string"]
          }
        ]
      }`;

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

    if (!hasAvailableBudget(ip)) {
      const entry = getBudget(ip);
      return NextResponse.json(
        {
          error: "Budget exhausted. You have used all your tokens for today.",
          remaining: Math.max(0, entry.remaining),
        },
        { status: 402 }
      );
    }

    const { raw_input, output_type, target_model } =
      (await req.json()) as ClarifyRequest;

    if (!raw_input) {
      return NextResponse.json(
        { error: "Raw input is required" },
        { status: 400 }
      );
    }

    const userPrompt = `desired_output: ${output_type || "text"}
                        model: ${target_model || "unknown"}
                        vague_prompt: ${raw_input}`;

    const result = await generateJsonCompletion<ClarifyResponse>({
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      validateJson: (parsed) =>
        Array.isArray(parsed.questions) ||
        typeof parsed.need_more_info === "boolean",
    });

    const entry = consumeBudget(ip, result.tokenUsage);

    return NextResponse.json({ ...result.data, remaining: entry.remaining });
  } catch (err: unknown) {
    if (err instanceof AiProviderError) {
      return NextResponse.json(
        { error: "Failed to connect to AI model", details: err.details },
        { status: err.status }
      );
    }
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Internal Server Error", details: message },
      { status: 500 }
    );
  }
}
