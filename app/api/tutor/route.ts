import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { tutorRequestSchema } from "@/lib/validation";
import { askTutor } from "@/lib/ai/provider";
import { prisma } from "@/lib/prisma";
import { checkAiQuota, originAllowed } from "@/lib/security";

export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!originAllowed(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sign in to use your private tutor." }, { status: 401 });
  const parsed = tutorRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a question (up to 3,000 characters)." }, { status: 400 });
  try {
    const quota = await checkAiQuota(session.user.id);
    if (!quota.allowed) return NextResponse.json({ error: quota.reason }, { status: 429 });
    const result = await askTutor(parsed.data);
    await prisma.aIUsageRecord.create({ data: { userId: session.user.id, feature: "TUTOR", provider: process.env.AI_PROVIDER ?? "openai-compatible", model: process.env.AI_MODEL ?? "configured", inputTokens: result.usage.inputTokens, outputTokens: result.usage.outputTokens } }).catch((error) => console.error("AI usage logging failed", error));
    return NextResponse.json({ answer: result.answer });
  } catch (error) {
    if (error instanceof Error && error.message === "AI_NOT_CONFIGURED") return NextResponse.json({ error: "The tutor is not set up yet. Add your AI provider settings on the server to enable it." }, { status: 503 });
    if (error instanceof Error && error.name === "AbortError") return NextResponse.json({ error: "The tutor took too long to respond. Please try again." }, { status: 504 });
    console.error("Tutor request failed", error);
    return NextResponse.json({ error: "The tutor is temporarily unavailable. Your question was not saved; please try again." }, { status: 502 });
  }
}
