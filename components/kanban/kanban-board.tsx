"use client";

import {
  type DragEndEvent,
  DragOverlay,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { motion } from "framer-motion";
import { Activity, CheckCheck, Command, Loader2, Plus, Search, Sparkles, X } from "lucide-react";
import { startTransition, useDeferredValue, useState } from "react";
import { useShallow } from "zustand/react/shallow";

import { KanbanBoardSkeleton } from "@/components/kanban/kanban-board-skeleton";
import { CardFormModal } from "@/components/kanban/card-form-modal";
import { DeleteCardModal } from "@/components/kanban/delete-card-modal";
import { KanbanCardPreview } from "@/components/kanban/kanban-card";
import { KanbanColumn } from "@/components/kanban/kanban-column";
import { KANBAN_STATUSES, createEmptyColumns, getBoardMetrics, normalizeSearchValue } from "@/lib/kanban";
import { cn } from "@/lib/utils";
import { useKanbanStore } from "@/store/useKanbanStore";
import type { BoardColumns, CardFormValues, KanbanCard as KanbanCardType, KanbanStatus } from "@/types/kanban";

function findCardById(columns: BoardColumns, cardId: string) {
  for (const status of KANBAN_STATUSES) {
    const card = columns[status].find((item) => item.id === cardId);

    if (card) {
      return card;
    }
  }

  return null;
}

function createFilteredColumns(columns: BoardColumns, query: string) {
  if (!query) {
    return columns;
  }

  const nextColumns = createEmptyColumns();

  for (const status of KANBAN_STATUSES) {
    nextColumns[status] = columns[status].filter((card) => {
      const haystack = `${card.title} ${card.description}`.toLowerCase();

      return haystack.includes(query);
    });
  }

  return nextColumns;
}

export function KanbanBoard() {
  const { addCard, columns, deleteCard, hasHydrated, isSyncing, moveCard, updateCard } = useKanbanStore(
    useShallow((state) => ({
      addCard: state.addCard,
      columns: state.columns,
      deleteCard: state.deleteCard,
      hasHydrated: state.hasHydrated,
      isSyncing: state.isSyncing,
      moveCard: state.moveCard,
      updateCard: state.updateCard,
    })),
  );

  const [searchValue, setSearchValue] = useState("");
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<KanbanCardType | null>(null);
  const [deletingCard, setDeletingCard] = useState<KanbanCardType | null>(null);

  const deferredSearchValue = useDeferredValue(searchValue);
  const normalizedQuery = normalizeSearchValue(deferredSearchValue);
  const filteredColumns = createFilteredColumns(columns, normalizedQuery);
  const activeCard = activeCardId ? findCardById(columns, activeCardId) : null;
  const metrics = getBoardMetrics(columns);
  const totalCards = metrics.total;
  const filteredCount = KANBAN_STATUSES.reduce((count, status) => count + filteredColumns[status].length, 0);
  const boardSummary = [
    {
      label: "Total cards",
      value: metrics.total,
      detail: "Across every workflow state",
      icon: Command,
      accentClassName: "from-white/16 via-white/6 to-transparent",
    },
    {
      label: "Active work",
      value: metrics.inProgress,
      detail: "Cards moving right now",
      icon: Activity,
      accentClassName: "from-sky-400/18 via-sky-400/8 to-transparent",
    },
    {
      label: "Completion rate",
      value: `${metrics.completionRate}%`,
      detail:
        metrics.completed > 0
          ? `${metrics.completed} completed card${metrics.completed === 1 ? "" : "s"}`
          : "No cards completed yet",
      icon: CheckCheck,
      accentClassName: "from-emerald-400/18 via-emerald-400/8 to-transparent",
    },
  ] as const;

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleCreateCard = (values: CardFormValues) => {
    addCard(values);
  };

  const handleUpdateCard = (values: CardFormValues) => {
    if (!editingCard) {
      return;
    }

    updateCard(editingCard.id, values);
  };

  const handleDeleteCard = () => {
    if (!deletingCard) {
      return;
    }

    deleteCard(deletingCard.id);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveCardId(null);

    const { active, over } = event;

    if (!over) {
      return;
    }

    const activeType = active.data.current?.type;

    if (activeType !== "card") {
      return;
    }

    const overType = over.data.current?.type;
    const toStatus =
      overType === "column"
        ? (over.id as KanbanStatus)
        : (over.data.current?.status as KanbanStatus | undefined);

    if (!toStatus) {
      return;
    }

    moveCard({
      cardId: String(active.id),
      overCardId: overType === "card" ? String(over.id) : undefined,
      toStatus,
    });
  };

  if (!hasHydrated) {
    return <KanbanBoardSkeleton />;
  }

  return (
    <>
      <section className="surface-panel overflow-hidden p-6 sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(255,255,255,0.06),transparent_38%)]" />
        <div className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full bg-sky-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full bg-fuchsia-500/8 blur-3xl" />
        <p aria-live="polite" className="sr-only" role="status">
          {isSyncing ? "Saving your latest board changes." : "All board changes are saved locally."}{" "}
          {normalizedQuery
            ? `${filteredCount} card${filteredCount === 1 ? "" : "s"} match the current search.`
            : `${totalCards} card${totalCards === 1 ? "" : "s"} on the board.`}
        </p>
        <div className="relative">
          <div className="mb-8 flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-neutral-300">
                <Sparkles className="h-4 w-4 text-sky-300" />
                Optimistic workflow enabled
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_16px_rgba(74,222,128,0.5)]" />
              </div>
              <h1 className="text-4xl font-semibold tracking-[-0.04em] text-neutral-50 sm:text-5xl lg:text-6xl">
                Mini Kanban Board
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-neutral-400 sm:text-lg">
                A Linear-inspired control surface for focused work. Cards move instantly, state persists locally, and the
                interface stays calm while sync finishes in the background.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 xl:max-w-md">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500" />
                <input
                  aria-label="Search cards by title or description"
                  className="field-input-dark h-12 pl-11 pr-11"
                  onChange={(event) => {
                    startTransition(() => {
                      setSearchValue(event.target.value);
                    });
                  }}
                  placeholder="Search cards by title or description"
                  value={searchValue}
                />
                {searchValue ? (
                  <button
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 rounded-full p-2 text-neutral-500 transition hover:bg-white/[0.06] hover:text-neutral-100"
                    onClick={() => setSearchValue("")}
                    type="button"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-medium text-neutral-300">
                    {totalCards} total cards
                  </span>
                  <span
                    aria-live="polite"
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-medium",
                      isSyncing
                        ? "border-sky-400/20 bg-sky-400/10 text-sky-100"
                        : "border-emerald-400/20 bg-emerald-400/10 text-emerald-100",
                    )}
                    role="status"
                  >
                    {isSyncing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {isSyncing ? "Syncing in background" : "All changes captured"}
                  </span>
                </div>
                <button
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-neutral-50 px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-white"
                  onClick={() => setIsCreateModalOpen(true)}
                  type="button"
                >
                  <Plus className="h-4 w-4" />
                  Add card
                </button>
              </div>
            </div>
          </div>

          <div className="mb-6 grid gap-4 md:grid-cols-3">
            {boardSummary.map(({ accentClassName, detail, icon: Icon, label, value }, index) => (
              <motion.article
                key={label}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-sm"
                initial={{ opacity: 0, y: 14 }}
                transition={{ delay: index * 0.05, duration: 0.22 }}
              >
                <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b", accentClassName)} />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-neutral-400">{label}</p>
                    <p className="mt-2 text-2xl font-semibold tracking-tight text-neutral-50">{value}</p>
                  </div>
                  <span className="rounded-2xl border border-white/10 bg-black/20 p-2 text-neutral-200">
                    <Icon className="h-5 w-5" />
                  </span>
                </div>
                <p className="relative mt-3 text-sm text-neutral-500">{detail}</p>
              </motion.article>
            ))}
          </div>

          {normalizedQuery && filteredCount === 0 ? (
            <div className="mb-5 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-4 text-sm text-neutral-400">
              No cards match <span className="font-semibold text-neutral-50">&ldquo;{searchValue}&rdquo;</span>. Try another
              keyword or clear the filter.
            </div>
          ) : totalCards === 0 ? (
            <div className="mb-5 rounded-2xl border border-dashed border-white/10 bg-white/[0.03] px-5 py-5 text-sm text-neutral-400">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-base font-semibold text-neutral-50">Your board is ready for its first task.</p>
                  <p className="mt-1">
                    Create a card and it will land in Pending immediately so the workflow can start cleanly.
                  </p>
                </div>
                <button
                  className="inline-flex items-center justify-center gap-2 rounded-2xl bg-neutral-50 px-4 py-3 text-sm font-semibold text-neutral-950 transition hover:bg-white"
                  onClick={() => setIsCreateModalOpen(true)}
                  type="button"
                >
                  <Plus className="h-4 w-4" />
                  Add first card
                </button>
              </div>
            </div>
          ) : null}

          <DndContext
            collisionDetection={closestCorners}
            onDragCancel={() => setActiveCardId(null)}
            onDragEnd={handleDragEnd}
            onDragStart={(event) => {
              if (event.active.data.current?.type === "card") {
                setActiveCardId(String(event.active.id));
              }
            }}
            sensors={sensors}
          >
            <div className="grid gap-5 xl:grid-cols-3">
              {KANBAN_STATUSES.map((status) => (
                <KanbanColumn
                  key={status}
                  cards={filteredColumns[status]}
                  isFiltering={Boolean(normalizedQuery)}
                  onDelete={(card) => setDeletingCard(card)}
                  onEdit={(card) => setEditingCard(card)}
                  status={status}
                />
              ))}
            </div>
            <DragOverlay>
              {activeCard ? (
                <KanbanCardPreview
                  card={activeCard}
                  onDelete={(card) => setDeletingCard(card)}
                  onEdit={(card) => setEditingCard(card)}
                />
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>
      </section>

      <CardFormModal
        key={isCreateModalOpen ? "create-open" : "create-closed"}
        mode="create"
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateCard}
        open={isCreateModalOpen}
      />
      <CardFormModal
        key={editingCard ? `edit-${editingCard.id}-${editingCard.updatedAt}` : "edit-closed"}
        initialValues={
          editingCard
            ? {
                title: editingCard.title,
                description: editingCard.description,
              }
            : undefined
        }
        mode="edit"
        onClose={() => setEditingCard(null)}
        onSubmit={handleUpdateCard}
        open={Boolean(editingCard)}
      />
      <DeleteCardModal
        cardTitle={deletingCard?.title}
        onClose={() => setDeletingCard(null)}
        onConfirm={handleDeleteCard}
        open={Boolean(deletingCard)}
      />
    </>
  );
}
