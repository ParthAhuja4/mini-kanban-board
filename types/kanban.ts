export type KanbanStatus = "pending" | "in-progress" | "completed";

export interface KanbanCard {
  id: string;
  title: string;
  description: string;
  status: KanbanStatus;
  createdAt: string;
  updatedAt: string;
}

export type BoardColumns = Record<KanbanStatus, KanbanCard[]>;

export interface CardFormValues {
  title: string;
  description: string;
}
