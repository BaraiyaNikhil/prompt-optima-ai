import { NextResponse } from "next/server";
import type { OptimizeRequest } from "@/types/api";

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
Do NOT answer the user's original task.
ONLY generate the optimized prompt.
Give formated Prompt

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

Return ONLY valid JSON:

{
  "optimized_prompt": "string",
  "improvements_made": [
    "string"
  ]
}`;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as OptimizeRequest;

    if (!body.raw_input) {
      return NextResponse.json(
        { error: "Raw input is required" },
        { status: 400 }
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
        },
        body: JSON.stringify({
          models: [
            "openai/gpt-oss-120b:free",
            // "inclusionai/ling-2.6-1t:free",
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

    let parsedContent;
    try {
      const rawContent: string = data.choices[0].message.content;
      // Strip markdown code fences if present
      const jsonMatch = rawContent.match(/```(?:json)?\n([\s\S]*?)```/);
      const jsonString = jsonMatch ? jsonMatch[1] : rawContent;
      parsedContent = JSON.parse(jsonString);
    } catch {
      parsedContent = { raw_response: data.choices[0].message.content };
    }

    return NextResponse.json(parsedContent);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: "Internal Server Error", details: message },
      { status: 500 }
    );
  }
}
