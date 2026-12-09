import { NextResponse } from "next/server";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { originAllowed } from "@/lib/security";
export const runtime="nodejs";
export async function DELETE(request:Request,{params}:{params:Promise<{id:string}>}){if(!originAllowed(request))return NextResponse.json({error:"Request origin is not allowed."},{status:403});const session=await auth();if(!session?.user?.id)return NextResponse.json({error:"Please sign in."},{status:401});const{id}=await params;try{const document=await prisma.uploadedDocument.findFirst({where:{id,userId:session.user.id},select:{id:true,storageKey:true}});if(!document)return NextResponse.json({error:"Document not found."},{status:404});const root=path.resolve(process.env.DOCUMENT_STORAGE_DIR||"./private-uploads");const target=path.resolve(root,document.storageKey);if(!target.startsWith(`${root}${path.sep}`))return NextResponse.json({error:"Invalid private storage key."},{status:500});await prisma.uploadedDocument.delete({where:{id:document.id}});await unlink(target).catch(error=>{console.error("Private upload cleanup failed",error);});return NextResponse.json({ok:true});}catch(error){console.error("Document deletion failed",error);return NextResponse.json({error:"Could not delete this document."},{status:503});}}
