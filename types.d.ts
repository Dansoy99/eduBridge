import "next-auth";
declare module "next-auth" {
  interface Session { user: { id: string; role: "STUDENT" | "TEACHER" | "ADMIN" } & NonNullable<Session["user"]> }
}
