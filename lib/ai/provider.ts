import { z } from "zod";

const completionSchema = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1),
  usage: z.object({ prompt_tokens: z.number().optional(), completion_tokens: z.number().optional() }).optional(),
});
export type TutorMode = "BEGINNER" | "STUDENT" | "COLLEGE" | "EXAM";
export type TutorInput = { question: string; gradeLevel: string; language: "English" | "Filipino"; mode: TutorMode };

export async function askTutor(input: TutorInput): Promise<{ answer: string; usage: { inputTokens: number; outputTokens: number } }> {
  const apiKey = process.env.AI_API_KEY;
  const baseUrl = process.env.AI_BASE_URL;
  const model = process.env.AI_MODEL;
  if (!apiKey || !baseUrl || !model) throw new Error("AI_NOT_CONFIGURED");
  const modeGuide: Record<TutorMode, string> = {
    BEGINNER: "Use very simple language, short sentences, and a familiar example.",
    STUDENT: "Explain at a school level, define new terms, and show one example.",
    COLLEGE: "Give a precise, nuanced explanation and note relevant assumptions.",
    EXAM: "Prioritize key concepts, common mistakes, and finish with one quick practice question.",
  };
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 25_000);
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, "")}/chat/completions`, {
      method: "POST", signal: controller.signal,
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0.4, max_tokens: 900, messages: [
        { role: "system", content: `You are EduBridge, a patient learning tutor. Help the learner understand, do not just give answers. ${modeGuide[input.mode]} Respond in ${input.language}. Keep a supportive, age-appropriate tone. Show math steps when useful. If a problem is ambiguous, ask one clear question.` },
        { role: "user", content: `Grade / level: ${input.gradeLevel}\nLearner question: ${input.question}` },
      ] }),
    });
    if (!response.ok) throw new Error(`AI_PROVIDER_${response.status}`);
    const result = completionSchema.safeParse(await response.json());
    if (!result.success) throw new Error("AI_INVALID_RESPONSE");
    const answer = result.data.choices[0]?.message.content.trim();
    if (!answer) throw new Error("AI_EMPTY_RESPONSE");
    return { answer, usage: { inputTokens: result.data.usage?.prompt_tokens ?? 0, outputTokens: result.data.usage?.completion_tokens ?? 0 } };
  } finally { clearTimeout(timeout); }
}
