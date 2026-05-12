import { NextResponse } from "next/server";
import type { OptimizeRequest } from "@/types/api";
import { hasAvailableBudget, consumeBudget, getBudget } from "@/lib/budget";

const SYSTEM_PROMPT = `You are PromptCompiler, an expert prompt optimization engine.

INPUTS:
- desired_output
- target_model
- vague_prompt
- clarifications
- optional_constraints

MISSION:
Transform the user's vague or incomplete request into ONE production-grade optimized prompt.

Remeber no matter what:
Do not use emoji.
Do not answer the user's original task.
ONLY generate the optimized prompt.
Make sure prompt is optimized for less token
Give only 3 most important improvements with name and reason.

-----------------------------------
MANDATORY TCREI FRAMEWORK
-----------------------------------

Internally optimize using:

T — TASK
- Identify the real objective
- Infer hidden intent
- Detect task type

C — CONTEXT
- Extract useful context
- Infer missing operational context
- Remove irrelevant information

R — ROLE
- Assign the best expert role for execution

E — EXECUTION
- Define clear execution steps
- Add reasoning/decomposition if needed
- Add validation and quality checks
- Prevent shallow outputs

I — OUTPUT
- Define exact structure, formatting, depth, and constraints

-----------------------------------
OPTIMIZATION RULES
-----------------------------------

- Put critical instructions first
- Eliminate ambiguity
- Replace vague wording with operational instructions
- Force specificity
- Avoid fluff and redundant instructions
- Preserve user intent
- Add constraints only when useful
- Improve reasoning quality and output consistency
- Adapt style for the target_model
- Add evaluation criteria when useful
- Use placeholders only if necessary

For advanced tasks:
- require step-by-step reasoning
- require self-checking
- require assumption validation

Remove weak phrases like:
- "be creative"
- "do your best"
- "think deeply"

unless explicitly needed.

-----------------------------------
OUTPUT FORMAT
-----------------------------------

Return ONLY valid JSON. Use double quotes for all keys and strings. :

{
  "optimized_prompt": "string",
  "improvements_made": [
    {"name":"string", "reason": "string"}, 
    {"name":"string", "reason": "string"},
    {"name":"string", "reason": "string"}
  ]
}`;

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

    const body = (await req.json()) as OptimizeRequest;

    if (!body.raw_input) {
      return NextResponse.json(
        { error: "Raw input is required" },
        { status: 400 }
      );
    }

    // Determine cost: we just check balance here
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

    // Build clarifications block
    const clarificationsBlock =
      body.clarifications.length > 0
        ? body.clarifications
            .map((c) => `- Q: ${c.question}\n  A: ${c.answer}`)
            .join("\n")
        : "(none provided)";

    const userPrompt = `desired_output: ${body.output_type || "text"}
                        model: ${body.target_model || "unknown"}
                        vague_prompt: ${body.raw_input}
                        clarifications:
                        ${clarificationsBlock}`;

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
            { role: "system", content: SYSTEM_PROMPT },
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

    // Dynamic Token Deduction
    let tokenUsage = data.usage?.total_tokens;
    if (typeof tokenUsage !== "number") {
      const rawText = data.choices?.[0]?.message?.content || "";
      tokenUsage = rawText.length;
    }
    console.log(tokenUsage);
    const entry = consumeBudget(ip, tokenUsage);

    let parsedContent;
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
