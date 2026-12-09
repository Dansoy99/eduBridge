import { AppShell } from "@/components/app-shell";
import { NotesWorkspace } from "@/components/study-tools";
export const dynamic="force-dynamic";
export default function NotesPage(){return <AppShell title="Study notes"><NotesWorkspace/></AppShell>}
