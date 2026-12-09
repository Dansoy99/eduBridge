import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signupSchema } from "@/lib/validation";
import { originAllowed } from "@/lib/security";

export async function POST(request: Request) {
  if (!originAllowed(request)) return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  const input = signupSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return NextResponse.json({ error: "Please check your details. Use a valid email and a password of at least 10 characters." }, { status: 400 });
  try {
    const email = input.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
    const passwordHash = await hash(input.data.password, 12);
    const user = await prisma.user.create({
      data: { name: input.data.name, email, passwordHash, profile: { create: {} } },
      select: { id: true },
    });
    return NextResponse.json({ userId: user.id }, { status: 201 });
  } catch (error) {
    console.error("Signup failed", error);
    return NextResponse.json({ error: "Account creation is temporarily unavailable. Please try again later." }, { status: 503 });
  }
}
