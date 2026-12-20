import { NextResponse } from "next/server";
import type { OptimizeRequest, OptimizeResponse } from "@/types/api";
import { hasAvailableBudget, consumeBudget, getBudget } from "@/lib/budget";
import { AiProviderError, generateJsonCompletion } from "@/lib/ai";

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
    const clarifications = body.clarifications ?? [];
    const clarificationsBlock =
      clarifications.length > 0
        ? clarifications
            .map((c) => `- Q: ${c.question}\n  A: ${c.answer}`)
            .join("\n")
        : "(none provided)";

    const userPrompt = `desired_output: ${body.output_type || "text"}
                        model: ${body.target_model || "unknown"}
                        vague_prompt: ${body.raw_input}
                        clarifications:
                        ${clarificationsBlock}`;

    const result = await generateJsonCompletion<OptimizeResponse>({
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      validateJson: (parsed) =>
        typeof parsed.optimized_prompt === "string" &&
        parsed.optimized_prompt.trim().length > 0,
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
