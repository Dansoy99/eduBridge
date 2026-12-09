import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export const dynamic="force-dynamic";
export async function GET() {
  let database="unconfigured";
  if(process.env.DATABASE_URL){try{await prisma.$queryRaw`SELECT 1`;database="available";}catch{database="unavailable";}}
  const ai=Boolean(process.env.AI_API_KEY&&process.env.AI_BASE_URL&&process.env.AI_MODEL);
  const status=database==="available"?"ok":"degraded";
  return NextResponse.json({status,services:{database,ai:ai?"configured":"not-configured"}},{status:status==="ok"?200:503});
}
