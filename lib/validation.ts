import { z } from "zod";
export const tutorRequestSchema=z.object({question:z.string().trim().min(2).max(3000),gradeLevel:z.string().max(80).default("Student"),language:z.enum(["English","Filipino"]).default("English"),mode:z.enum(["BEGINNER","STUDENT","COLLEGE","EXAM"]).default("STUDENT")});
export const signupSchema=z.object({name:z.string().trim().min(2).max(80),email:z.string().trim().email().max(254),password:z.string().min(10).max(128)});
export const noteSchema=z.object({title:z.string().trim().min(1).max(160),content:z.string().max(50000),bookmarked:z.boolean().optional()});
