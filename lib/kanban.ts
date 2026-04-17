import type { BoardColumns, CardFormValues, KanbanStatus } from "@/types/kanban";

export interface BoardMetrics {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  completionRate: number;
}

export const KANBAN_STATUSES: KanbanStatus[] = [
  "pending",
  "in-progress",
  "completed",
];

export const EMPTY_CARD_FORM: CardFormValues = {
  title: "",
  description: "",
};

export const COLUMN_META: Record<
  KanbanStatus,
  {
    title: string;
    description: string;
    surfaceClassName: string;
    badgeClassName: string;
    accentClassName: string;
    dotClassName: string;
    iconClassName: string;
  }
> = {
  pending: {
    title: "Pending",
    description: "Ideas that are ready to be picked up.",
    surfaceClassName: "shadow-[0_20px_60px_-38px_rgba(245,158,11,0.28)]",
    badgeClassName: "border border-amber-400/20 bg-amber-400/10 text-amber-100",
    accentClassName: "from-amber-300/18 via-amber-300/6 to-transparent",
    dotClassName: "bg-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.65)]",
    iconClassName: "text-amber-200",
  },
  "in-progress": {
    title: "In Progress",
    description: "Cards currently being worked on.",
    surfaceClassName: "shadow-[0_20px_60px_-38px_rgba(59,130,246,0.3)]",
    badgeClassName: "border border-sky-400/20 bg-sky-400/10 text-sky-100",
    accentClassName: "from-sky-300/18 via-sky-300/6 to-transparent",
    dotClassName: "bg-sky-400 shadow-[0_0_18px_rgba(96,165,250,0.6)]",
    iconClassName: "text-sky-200",
  },
  completed: {
    title: "Completed",
    description: "Finished work that is ready to celebrate.",
    surfaceClassName: "shadow-[0_20px_60px_-38px_rgba(34,197,94,0.28)]",
    badgeClassName: "border border-emerald-400/20 bg-emerald-400/10 text-emerald-100",
    accentClassName: "from-emerald-300/18 via-emerald-300/6 to-transparent",
    dotClassName: "bg-emerald-400 shadow-[0_0_18px_rgba(74,222,128,0.55)]",
    iconClassName: "text-emerald-200",
  },
};

export function createEmptyColumns(): BoardColumns {
  return {
    pending: [],
    "in-progress": [],
    completed: [],
  };
}

export function normalizeSearchValue(value: string) {
  return value.trim().toLowerCase();
}

export function getBoardMetrics(columns: BoardColumns): BoardMetrics {
  const pending = columns.pending.length;
  const inProgress = columns["in-progress"].length;
  const completed = columns.completed.length;
  const total = pending + inProgress + completed;

  return {
    total,
    pending,
    inProgress,
    completed,
    completionRate: total > 0 ? Math.round((completed / total) * 100) : 0,
  };
}
