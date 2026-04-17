"use client";

import { ArrowRight, FileText, Sparkles } from "lucide-react";
import { type FormEvent, useId, useState } from "react";

import { Modal } from "@/components/ui/modal";
import { EMPTY_CARD_FORM } from "@/lib/kanban";
import type { CardFormValues } from "@/types/kanban";

interface CardFormModalProps {
  open: boolean;
  mode: "create" | "edit";
  initialValues?: CardFormValues;
  onClose: () => void;
  onSubmit: (values: CardFormValues) => void;
}

interface ValidationErrors {
  title?: string;
  description?: string;
}

export function CardFormModal({
  open,
  mode,
  initialValues = EMPTY_CARD_FORM,
  onClose,
  onSubmit,
}: CardFormModalProps) {
  const formId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const [values, setValues] = useState<CardFormValues>(() => initialValues);
  const [errors, setErrors] = useState<ValidationErrors>({});

  const modalCopy =
    mode === "create"
      ? {
          title: "Create a new card",
          description:
            "Shape the next task in a focused modal. New cards appear instantly in Pending while persistence catches up quietly.",
          cta: "Create card",
        }
      : {
          title: "Edit card",
          description:
            "Update the task details and the board will reflect the change immediately with optimistic UI feedback.",
          cta: "Save changes",
        };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextValues = {
      title: values.title.trim(),
      description: values.description.trim(),
    };

    const nextErrors: ValidationErrors = {};

    if (!nextValues.title) {
      nextErrors.title = "A card title is required.";
    }

    if (!nextValues.description) {
      nextErrors.description = "A card description is required.";
    }

    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    onSubmit(nextValues);
    onClose();
  };

  return (
    <Modal
      className="max-w-2xl"
      description={modalCopy.description}
      onClose={onClose}
      open={open}
      title={modalCopy.title}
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
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-neutral-50 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition hover:bg-white"
            form={formId}
            type="submit"
          >
            <ArrowRight className="h-4 w-4" />
            {modalCopy.cta}
          </button>
        </div>
      }
    >
      <form id={formId} className="space-y-5" onSubmit={handleSubmit}>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-start gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-2 text-neutral-200">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-medium text-neutral-100">
                Precision-first task editing
              </p>
              <p className="mt-1 text-sm leading-6 text-neutral-400">
                Keep titles sharp, write clear outcome-oriented descriptions,
                and let the board feel instant.
              </p>
            </div>
          </div>
        </div>
        <div className="space-y-2">
          <label
            className="flex items-center gap-2 text-sm font-medium text-neutral-200"
            htmlFor={titleId}
          >
            <FileText className="h-4 w-4 text-neutral-500" />
            Title
          </label>
          <input
            aria-invalid={Boolean(errors.title)}
            className="field-input-dark"
            id={titleId}
            maxLength={90}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                title: event.target.value,
              }))
            }
            placeholder="Ship dashboard redesign"
            required
            value={values.title}
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-rose-400">{errors.title}</p>
            <span className="text-xs text-neutral-500">
              {values.title.length}/90
            </span>
          </div>
        </div>
        <div className="space-y-2">
          <label
            className="text-sm font-medium text-neutral-200"
            htmlFor={descriptionId}
          >
            Description
          </label>
          <textarea
            aria-invalid={Boolean(errors.description)}
            className="field-input-dark min-h-32 resize-none"
            id={descriptionId}
            maxLength={280}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                description: event.target.value,
              }))
            }
            placeholder="Summarize the task, constraints, and what success looks like."
            required
            value={values.description}
          />
          <div className="flex items-center justify-between">
            <p className="text-xs text-rose-400">{errors.description}</p>
            <span className="text-xs text-neutral-500">
              {values.description.length}/280
            </span>
          </div>
        </div>
      </form>
    </Modal>
  );
}
