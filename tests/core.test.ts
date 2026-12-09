import { describe, expect, it } from "vitest";
import { splitIntoChunks } from "@/lib/documents/chunking";
import { signupSchema, tutorRequestSchema } from "@/lib/validation";
import { originAllowed } from "@/lib/security";

describe("input validation",()=>{
  it("accepts a bounded tutor request with defaults",()=>{const result=tutorRequestSchema.safeParse({question:"Explain fractions"});expect(result.success).toBe(true);if(result.success){expect(result.data.language).toBe("English");expect(result.data.mode).toBe("STUDENT");}});
  it("rejects overly long tutor prompts and unsupported languages",()=>{expect(tutorRequestSchema.safeParse({question:"x".repeat(3001)}).success).toBe(false);expect(tutorRequestSchema.safeParse({question:"Hello",language:"Spanish"}).success).toBe(false);});
  it("requires a valid email and at least ten password characters",()=>{expect(signupSchema.safeParse({name:"Learner",email:"student@example.org",password:"safe-pass-123"}).success).toBe(true);expect(signupSchema.safeParse({name:"A",email:"bad",password:"tiny"}).success).toBe(false);});
});
describe("document chunking",()=>{
  it("returns overlapping bounded chunks and preserves the full text",()=>{const input="abcdefghij".repeat(50);const chunks=splitIntoChunks(input,100,20);expect(chunks.length).toBeGreaterThan(1);expect(chunks.every(c=>c.length<=100)).toBe(true);expect(chunks.join("").length).toBeGreaterThanOrEqual(input.length);});
  it("handles empty and null-containing text safely",()=>{expect(splitIntoChunks("  ")).toEqual([]);expect(splitIntoChunks("abc\u0000def")).toEqual(["abcdef"]);});
});
describe("request origin guard",()=>{
  it("allows same-origin requests and rejects a foreign origin",()=>{expect(originAllowed(new Request("https://learn.example/api",{headers:{origin:"https://learn.example"}}))).toBe(true);expect(originAllowed(new Request("https://learn.example/api",{headers:{origin:"https://evil.example"}}))).toBe(false);});
});
