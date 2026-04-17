import { KanbanBoard } from "@/components/kanban/kanban-board";

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1600px]">
        <KanbanBoard />
      </div>
    </main>
  );
}
