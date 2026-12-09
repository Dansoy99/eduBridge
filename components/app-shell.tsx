import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Brand } from "@/components/brand";
import { BookOpenText, BrainCircuit, ChartNoAxesCombined, FileStack, Flag, Layers3, LayoutDashboard, NotebookPen } from "lucide-react";
import { SignOutButton } from "@/components/sign-out-button";
const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, key: "Overview" },
  { href: "/tutor", label: "AI Tutor", icon: BrainCircuit, key: "AI Tutor" },
  { href: "/documents", label: "My documents", icon: FileStack, key: "My documents" },
  { href: "/quizzes", label: "Quizzes", icon: BookOpenText, key: "Quizzes" },
  { href: "/flashcards", label: "Flashcards", icon: Layers3, key: "Flashcards" },
  { href: "/notes", label: "Study notes", icon: NotebookPen, key: "Study notes" },
  { href: "/learning-path", label: "Learning path", icon: Flag, key: "Learning path" },
  { href: "/analytics", label: "Analytics", icon: ChartNoAxesCombined, key: "Analytics" },
];
export async function AppShell({ children, title }: { children: React.ReactNode; title: string }) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?next=/dashboard");
  const initials = (session.user.name || session.user.email || "Learner").slice(0, 1).toUpperCase();
  return <div className="app-page"><aside className="sidebar"><Brand/><div className="side-label">LEARNING SPACE</div><nav className="side-links" aria-label="Student tools">{links.map(({href,label,icon:Icon,key})=><Link key={href} href={href} aria-current={title===key?"page":undefined} className={`side-link ${title===key?"active":""}`}><Icon/><span>{label}</span></Link>)}</nav><div className="side-spacer"/><div className="sidebar-bottom"><div className="profile-mini"><span className="profile-avatar">{initials}</span><span><b>{session.user.name || "Learner"}</b><small>Student account</small></span></div></div></aside><section className="app-main"><header className="app-topbar"><div className="breadcrumb">Learning space <span style={{color:"#c3c9d4"}}> / </span> <strong style={{color:"#48556c",fontWeight:650}}>{title}</strong></div><div className="top-actions"><SignOutButton/><span className="profile-avatar">{initials}</span></div></header><main id="main-content" className="page-content">{children}</main></section></div>;
}
