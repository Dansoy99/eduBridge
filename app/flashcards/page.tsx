import { AppShell } from "@/components/app-shell";
export const dynamic="force-dynamic";
export default function FlashcardsPage(){return <AppShell title="Flashcards"><div className="page-title-row"><div><h1>Flashcards</h1><p>Make ideas easier to revisit over time.</p></div></div><section className="surface empty-state"><div className="empty-icon">F</div><h3>Flashcard review is coming in the next phase</h3><p>Flashcard and review data models are ready, but card generation, review scheduling, and the spaced-repetition workflow are not implemented yet.</p></section></AppShell>}
