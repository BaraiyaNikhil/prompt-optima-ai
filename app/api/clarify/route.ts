import { NextResponse } from "next/server";
import type { ClarifyRequest } from "@/types/api";
import { hasAvailableBudget, consumeBudget, getBudget } from "@/lib/budget";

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
      4. Never exceed 6 questions but don't force for only 3 questions if more is needed and don't ask crtitcal questions only if you dont need it.

      Return ONLY valid JSON. Use double quotes for all keys and strings. No markdown formatting:

      Output schema:
      {
        "need_more_info": true | false,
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

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "HTTP-Referer": "http://localhost:3000",
          "X-Title": "PromptOptimaAI",
          "X-OpenRouter-Cache": "true",
        },
        body: JSON.stringify({
          models: [
            "inclusionai/ring-2.6-1t:free",
            "openai/gpt-oss-120b:free",
            "tencent/hy3-preview:free",
          ],
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          response_format: { type: "json_object" },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json(
        { error: "Failed to connect to AI model", details: err },
        { status: response.status }
      );
    }

    const data = await response.json();
    let parsedContent;

    // Dynamic Token Deduction
    let tokenUsage = data.usage?.total_tokens;
    if (typeof tokenUsage !== "number") {
      const rawText = data.choices?.[0]?.message?.content || "";
      tokenUsage = rawText.length;
    }
    console.log(tokenUsage);
    const entry = consumeBudget(ip, tokenUsage);

    try {
      let rawContent: string = data.choices[0].message.content;

      // Extract everything between the first '{' and the last '}'
      const firstBrace = rawContent.indexOf("{");
      const lastBrace = rawContent.lastIndexOf("}");

      if (firstBrace !== -1 && lastBrace !== -1) {
        rawContent = rawContent.substring(firstBrace, lastBrace + 1);
      }

      parsedContent = JSON.parse(rawContent);
    } catch (e) {
      console.error(
        "JSON parsing failed. Raw content:",
        data.choices[0].message.content
      );
      parsedContent = { raw_response: data.choices[0].message.content };
    }

    return NextResponse.json({ ...parsedContent, remaining: entry.remaining });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Internal Server Error", details: message },
      { status: 500 }
    );
  }
}
