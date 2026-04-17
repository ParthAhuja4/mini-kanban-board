"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { KANBAN_STATUSES, createEmptyColumns } from "@/lib/kanban";
import type { BoardColumns, CardFormValues, KanbanCard, KanbanStatus } from "@/types/kanban";

interface MoveCardOptions {
  cardId: string;
  toStatus: KanbanStatus;
  overCardId?: string;
}

interface CardLocation {
  status: KanbanStatus;
  index: number;
  card: KanbanCard;
}

interface KanbanStore {
  columns: BoardColumns;
  hasHydrated: boolean;
  isSyncing: boolean;
  latestSyncRequest: number;
  setHasHydrated: (value: boolean) => void;
  addCard: (values: CardFormValues) => void;
  updateCard: (cardId: string, values: CardFormValues) => void;
  deleteCard: (cardId: string) => void;
  moveCard: (options: MoveCardOptions) => void;
}

function createCardId() {
  return globalThis.crypto?.randomUUID?.() ?? `card-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function findCardLocation(columns: BoardColumns, cardId: string): CardLocation | null {
  for (const status of KANBAN_STATUSES) {
    const index = columns[status].findIndex((card) => card.id === cardId);

    if (index !== -1) {
      return {
        status,
        index,
        card: columns[status][index],
      };
    }
  }

  return null;
}

const simulateBackendDelay = () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, 450);
  });

export const useKanbanStore = create<KanbanStore>()(
  persist(
    (set, get) => {
      const queueOptimisticSync = () => {
        const requestId = get().latestSyncRequest + 1;

        set({
          isSyncing: true,
          latestSyncRequest: requestId,
        });

        void simulateBackendDelay().finally(() => {
          if (get().latestSyncRequest === requestId) {
            set({ isSyncing: false });
          }
        });
      };

      return {
        columns: createEmptyColumns(),
        hasHydrated: false,
        isSyncing: false,
        latestSyncRequest: 0,
        setHasHydrated: (value) => set({ hasHydrated: value }),
        addCard: (values) => {
          const now = new Date().toISOString();
          const nextCard: KanbanCard = {
            id: createCardId(),
            title: values.title.trim(),
            description: values.description.trim(),
            status: "pending",
            createdAt: now,
            updatedAt: now,
          };

          set((state) => ({
            columns: {
              ...state.columns,
              pending: [nextCard, ...state.columns.pending],
            },
          }));

          queueOptimisticSync();
        },
        updateCard: (cardId, values) => {
          let didUpdate = false;

          set((state) => {
            const location = findCardLocation(state.columns, cardId);

            if (!location) {
              return state;
            }

            didUpdate = true;

            const nextCards = [...state.columns[location.status]];
            nextCards[location.index] = {
              ...location.card,
              title: values.title.trim(),
              description: values.description.trim(),
              updatedAt: new Date().toISOString(),
            };

            return {
              columns: {
                ...state.columns,
                [location.status]: nextCards,
              },
            };
          });

          if (didUpdate) {
            queueOptimisticSync();
          }
        },
        deleteCard: (cardId) => {
          let didDelete = false;

          set((state) => {
            const location = findCardLocation(state.columns, cardId);

            if (!location) {
              return state;
            }

            didDelete = true;

            return {
              columns: {
                ...state.columns,
                [location.status]: state.columns[location.status].filter((card) => card.id !== cardId),
              },
            };
          });

          if (didDelete) {
            queueOptimisticSync();
          }
        },
        moveCard: ({ cardId, toStatus, overCardId }) => {
          let didMove = false;

          set((state) => {
            const location = findCardLocation(state.columns, cardId);

            if (!location) {
              return state;
            }

            if (location.status === toStatus && (!overCardId || overCardId === cardId)) {
              return state;
            }

            const nextColumns: BoardColumns = {
              pending: [...state.columns.pending],
              "in-progress": [...state.columns["in-progress"]],
              completed: [...state.columns.completed],
            };

            const [removedCard] = nextColumns[location.status].splice(location.index, 1);
            const nextCard: KanbanCard = {
              ...removedCard,
              status: toStatus,
              updatedAt: new Date().toISOString(),
            };

            const targetIndex =
              overCardId && overCardId !== cardId
                ? nextColumns[toStatus].findIndex((card) => card.id === overCardId)
                : -1;

            nextColumns[toStatus].splice(targetIndex >= 0 ? targetIndex : nextColumns[toStatus].length, 0, nextCard);

            didMove = true;

            return { columns: nextColumns };
          });

          if (didMove) {
            queueOptimisticSync();
          }
        },
      };
    },
    {
      name: "mini-kanban-board-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        columns: state.columns,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    },
  ),
);
