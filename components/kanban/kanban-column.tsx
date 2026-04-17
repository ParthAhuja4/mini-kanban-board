"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleDashed, LoaderCircle } from "lucide-react";

import { KanbanCard } from "@/components/kanban/kanban-card";
import { COLUMN_META } from "@/lib/kanban";
import { cn } from "@/lib/utils";
import type {
  KanbanCard as KanbanCardType,
  KanbanStatus,
} from "@/types/kanban";

interface KanbanColumnProps {
  status: KanbanStatus;
  cards: KanbanCardType[];
  isFiltering: boolean;
  onEdit: (card: KanbanCardType) => void;
  onDelete: (card: KanbanCardType) => void;
}

const statusIconMap = {
  pending: CircleDashed,
  "in-progress": LoaderCircle,
  completed: CheckCircle2,
} as const;

export function KanbanColumn({
  status,
  cards,
  isFiltering,
  onEdit,
  onDelete,
}: KanbanColumnProps) {
  const meta = COLUMN_META[status];
  const Icon = statusIconMap[status];
  const { active, isOver, setNodeRef } = useDroppable({
    id: status,
    data: {
      type: "column",
      status,
    },
  });

  const hasActiveCard = active?.data.current?.type === "card";

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "column-shell min-h-130 p-5",
        meta.surfaceClassName,
        isOver && hasActiveCard
          ? "scale-[1.01] bg-white/8 ring-white/20 shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_30px_70px_-36px_rgba(59,130,246,0.32)]"
          : "",
      )}
    >
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-black/20">
              <Icon
                className={cn(
                  "h-5 w-5",
                  meta.iconClassName,
                  status === "in-progress"
                    ? "animate-spin [animation-duration:2.2s]"
                    : "",
                )}
              />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    meta.dotClassName,
                    status === "pending" ? "animate-pulse" : "",
                  )}
                />
                <h2 className="text-lg font-semibold tracking-tight text-neutral-50">
                  {meta.title}
                </h2>
              </div>
              <p className="text-sm text-neutral-400">{meta.description}</p>
            </div>
          </div>
        </div>
        <span
          className={cn(
            "rounded-full px-3 py-1 text-sm font-semibold",
            meta.badgeClassName,
          )}
        >
          {cards.length}
        </span>
      </div>

      <SortableContext
        items={cards.map((card) => card.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {cards.length > 0 ? (
              cards.map((card) => (
                <KanbanCard
                  key={card.id}
                  card={card}
                  onDelete={onDelete}
                  onEdit={onEdit}
                />
              ))
            ) : (
              <motion.div
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-dashed border-white/10 bg-black/20 px-5 py-10 text-center"
                exit={{ opacity: 0, y: -8 }}
                initial={{ opacity: 0, y: 12 }}
              >
                <p className="text-sm font-medium text-neutral-300">
                  {isFiltering
                    ? "No matching cards in this column."
                    : "No cards in this column yet."}
                </p>
                <p className="mt-2 text-sm text-neutral-500">
                  {isFiltering
                    ? "Try another search term or clear the filter."
                    : "Create a new card or drag one here to keep the flow moving."}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </SortableContext>
    </section>
  );
}
