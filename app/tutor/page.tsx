import { AppShell } from "@/components/app-shell";
import { TutorChat } from "@/components/tutor-chat";
export const dynamic="force-dynamic";
export default function TutorPage(){return <AppShell title="AI Tutor"><div className="page-title-row"><div><h1>AI Tutor</h1><p>A patient study partner for the things you’re figuring out.</p></div></div><TutorChat/></AppShell>}
