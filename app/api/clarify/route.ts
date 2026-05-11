import { NextResponse } from "next/server";
import type { ClarifyRequest, RateLimitEntry } from "@/types/api";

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
      - Do not answer the user’s task.
      - Do not explain your reasoning.
      - Do not ask low-value or redundant questions or repitive information.
      - Keep questions precise and answerable.
      - Each question must have exactly 3 suggestions to reduce user effort.
      - Output valid JSON only.

      Question selection logic:
      1. Ask critical missing info first.
      2. Then ask high-value missing info.
      3. Ask medium only if fewer than 3 questions were needed.
      4. Never exceed 6 questions.

      Output schema:
      {
        "need_more_info": true | false,
        "question_count": 3-6,
        "questions": [
          {
            "id": uniqueid,
            "question": "string",
            "type": "critical | high | medium",
            "suggestions": ["string", "string", "string"]
          }
        ]
      }`;

const globalForRateLimit = global as unknown as {
  rateLimits: Map<string, RateLimitEntry>;
};
const rateLimits =
  globalForRateLimit.rateLimits || new Map<string, RateLimitEntry>();
if (process.env.NODE_ENV !== "production")
  globalForRateLimit.rateLimits = rateLimits;

function getCurrentDateString() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "unknown-ip";
    const today = getCurrentDateString();

    const { raw_input, output_type, target_model } =
      (await req.json()) as ClarifyRequest;

    if (!raw_input) {
      return NextResponse.json(
        { error: "Raw input is required" },
        { status: 400 }
      );
    }

    const limitEntry = rateLimits.get(ip);
    if (limitEntry) {
      if (limitEntry.date !== today) {
        // Reset for new day
        rateLimits.set(ip, { count: 1, date: today });
      } else {
        if (limitEntry.count >= 10) {
          return NextResponse.json(
            {
              error:
                "Rate limit exceeded. You have 10 prompt optimizations a day. Try again tomorrow.",
            },
            { status: 429 }
          );
        }
        limitEntry.count += 1;
        rateLimits.set(ip, limitEntry);
      }
    } else {
      rateLimits.set(ip, { count: 1, date: today });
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
        },
        body: JSON.stringify({
          models: [
            "openai/gpt-oss-120b:free",
            // "inclusionai/ling-2.6-1t:free",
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
    try {
      const rawContent = data.choices[0].message.content;
      // Find JSON block if wrapped in markdown
      const jsonMatch = rawContent.match(/```(?:json)?\n([\s\S]*?)```/);
      const jsonString = jsonMatch ? jsonMatch[1] : rawContent;
      parsedContent = JSON.parse(jsonString);
    } catch (e) {
      // Fallback if parsing fails
      parsedContent = { raw_response: data.choices[0].message.content };
    }

    return NextResponse.json(parsedContent);
  } catch (err: any) {
    return NextResponse.json(
      { error: "Internal Server Error", details: err.message },
      { status: 500 }
    );
  }
}
