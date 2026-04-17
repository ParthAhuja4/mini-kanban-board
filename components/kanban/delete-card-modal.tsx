"use client";

import { AlertTriangle } from "lucide-react";

import { Modal } from "@/components/ui/modal";

interface DeleteCardModalProps {
  open: boolean;
  cardTitle?: string;
  onClose: () => void;
  onConfirm: () => void;
}

export function DeleteCardModal({
  open,
  cardTitle,
  onClose,
  onConfirm,
}: DeleteCardModalProps) {
  return (
    <Modal
      className="max-w-md"
      description="This removes the card immediately from the interface and finalizes that destructive action after the optimistic state settles."
      onClose={onClose}
      open={open}
      title="Delete card?"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-neutral-300 transition hover:border-white/20 hover:bg-white/[0.06] hover:text-neutral-50"
            onClick={onClose}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_30px_rgba(220,38,38,0.24)] transition hover:bg-red-500 hover:shadow-[0_0_36px_rgba(239,68,68,0.35)]"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            type="button"
          >
            Delete card
          </button>
        </div>
      }
    >
      <div className="flex items-start gap-4">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 p-3 text-red-300">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="space-y-2 text-sm text-neutral-400">
          <p>
            You are about to delete <span className="font-semibold text-neutral-50">{cardTitle ?? "this card"}</span>.
          </p>
          <p>Use this when the work is no longer needed or was added by mistake.</p>
        </div>
      </div>
    </Modal>
  );
}
