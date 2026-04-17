"use client";

function LoadingColumn() {
  return (
    <div className="column-shell min-h-[520px] p-5">
      <div className="mb-6 flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-4 w-24 animate-pulse rounded-full bg-white/10" />
          <div className="h-3 w-32 animate-pulse rounded-full bg-white/5" />
        </div>
        <div className="h-8 w-8 animate-pulse rounded-full bg-white/5" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="card-shell p-4">
            <div className="mb-3 h-4 w-2/3 animate-pulse rounded-full bg-white/10" />
            <div className="h-3 w-full animate-pulse rounded-full bg-white/5" />
            <div className="mt-2 h-3 w-5/6 animate-pulse rounded-full bg-white/5" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function KanbanBoardSkeleton() {
  return (
    <section className="surface-panel overflow-hidden p-6 sm:p-8">
      <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-3">
          <div className="h-11 w-72 animate-pulse rounded-full bg-white/10" />
          <div className="h-4 w-80 animate-pulse rounded-full bg-white/5" />
        </div>
        <div className="h-12 w-full animate-pulse rounded-2xl bg-white/5 lg:max-w-sm" />
      </div>
      <div className="mb-5 grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <div className="h-3 w-28 animate-pulse rounded-full bg-white/5" />
            <div className="mt-3 h-7 w-16 animate-pulse rounded-full bg-white/10" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <LoadingColumn />
        <LoadingColumn />
        <LoadingColumn />
      </div>
    </section>
  );
}
