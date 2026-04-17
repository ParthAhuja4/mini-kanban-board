"use client";

import type { DraggableAttributes, DraggableSyntheticListeners } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion } from "framer-motion";
import { CalendarClock, GripVertical, Pencil, Trash2 } from "lucide-react";
import type { CSSProperties } from "react";

import { COLUMN_META } from "@/lib/kanban";
import { cn } from "@/lib/utils";
import type { KanbanCard as KanbanCardType } from "@/types/kanban";

interface KanbanCardProps {
  card: KanbanCardType;
  onEdit: (card: KanbanCardType) => void;
  onDelete: (card: KanbanCardType) => void;
}

interface CardBodyProps extends KanbanCardProps {
  isOverlay?: boolean;
  dragHandleAttributes?: DraggableAttributes;
  dragHandleListeners?: DraggableSyntheticListeners;
  refCallback?: (element: HTMLElement | null) => void;
  style?: CSSProperties;
}

function formatCardTimestamp(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Recently updated";
  }

  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function CardBody({
  card,
  isOverlay = false,
  onEdit,
  onDelete,
  dragHandleAttributes,
  dragHandleListeners,
  refCallback,
  style,
}: CardBodyProps) {
  const meta = COLUMN_META[card.status];

  return (
    <motion.article
      ref={refCallback}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className={cn(
        "card-shell group",
        "hover:scale-[1.02] hover:border-white/20 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.04),0_28px_72px_-38px_rgba(59,130,246,0.34),inset_0_1px_0_rgba(255,255,255,0.06),inset_0_14px_24px_-22px_rgba(255,255,255,0.45)]",
        isOverlay ? "pointer-events-none rotate-[1.5deg] border-white/15" : "",
      )}
      exit={{ opacity: 0, scale: 0.98, y: -10 }}
      initial={isOverlay ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.985, y: 20 }}
      layout={!isOverlay}
      style={style}
      transition={{
        type: "spring",
        stiffness: 360,
        damping: 30,
        mass: 0.7,
      }}
    >
      <div className={cn("pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b", meta.accentClassName)} />
      <div className="relative flex h-full flex-col p-4">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="space-y-3">
            <span
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em]",
                meta.badgeClassName,
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  meta.dotClassName,
                  card.status === "pending" ? "animate-pulse" : "",
                )}
              />
              {meta.title}
            </span>
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold leading-tight tracking-tight text-neutral-50">
                {card.title}
              </h3>
              <div className="inline-flex items-center gap-2 text-xs text-neutral-500">
                <CalendarClock className="h-3.5 w-3.5" />
                {formatCardTimestamp(card.updatedAt)}
              </div>
            </div>
          </div>
          {!isOverlay ? (
            <button
              aria-label={`Drag ${card.title}`}
              className="rounded-xl border border-white/10 bg-white/[0.03] p-2 text-neutral-500 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-neutral-100"
              type="button"
              {...dragHandleAttributes}
              {...dragHandleListeners}
            >
              <GripVertical className="h-4 w-4" />
            </button>
          ) : null}
        </div>
        <p className="mb-5 whitespace-pre-wrap text-sm leading-6 text-neutral-400">
          {card.description}
        </p>
        <div className="mt-auto flex items-center justify-end gap-2 border-t border-white/10 pt-4">
          <button
            className="rounded-xl px-3 py-2 text-sm font-medium text-neutral-300 transition hover:bg-white/[0.06] hover:text-neutral-50"
            onClick={(event) => {
              event.stopPropagation();
              onEdit(card);
            }}
            type="button"
          >
            <span className="inline-flex items-center gap-2">
              <Pencil className="h-4 w-4" />
              Edit
            </span>
          </button>
          <button
            className="rounded-xl px-3 py-2 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
            onClick={(event) => {
              event.stopPropagation();
              onDelete(card);
            }}
            type="button"
          >
            <span className="inline-flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              Delete
            </span>
          </button>
        </div>
      </div>
    </motion.article>
  );
}

export function KanbanCard({ card, onEdit, onDelete }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: {
      type: "card",
      cardId: card.id,
      status: card.status,
    },
  });

  return (
    <CardBody
      card={card}
      dragHandleAttributes={attributes}
      dragHandleListeners={listeners}
      onDelete={onDelete}
      onEdit={onEdit}
      refCallback={setNodeRef}
      style={{
        opacity: isDragging ? 0.35 : 1,
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    />
  );
}

export function KanbanCardPreview({ card, onEdit, onDelete }: KanbanCardProps) {
  return <CardBody card={card} isOverlay onDelete={onDelete} onEdit={onEdit} />;
}
