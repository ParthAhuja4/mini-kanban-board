import { KanbanBoardSkeleton } from "@/components/kanban/kanban-board-skeleton";

export default function Loading() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
      <div className="mx-auto max-w-[1600px]">
        <KanbanBoardSkeleton />
      </div>
    </main>
  );
}
