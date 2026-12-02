"use client";

import { useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";

import { updatePartPriceAction } from "@/app/actions/repair";
import { FormField } from "@/components/ui/form-field";
import { formatMoney } from "@/lib/repair/format";
import { parseMoneyToCents } from "@/lib/repair/validation";
import { cn } from "@/lib/utils";

/** Inline editing expands the row so fields and feedback cannot be clipped by the table. */
export function PriceEditor({
  partId,
  partName,
  priceCents,
  costCents,
}: {
  partId: string;
  partName: string;
  priceCents: number;
  costCents: number;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState((priceCents / 100).toFixed(2));
  const editButton = useRef<HTMLButtonElement>(null);
  const inputId = useId();
  const formId = `${inputId}-form`;
  const underCost = priceCents < costCents;

  const closeEditor = () => {
    setEditing(false);
    requestAnimationFrame(() => editButton.current?.focus());
  };

  return (
    <div className="pw-price-editor min-w-0 max-w-[24rem] whitespace-normal">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <p className={cn("figure text-[14px] font-medium", underCost ? "text-warn" : "text-ink")}>
          {formatMoney(priceCents)}
        </p>
        {!editing ? (
          <button
            ref={editButton}
            data-motion="secondary"
            type="button"
            onClick={() => {
              setDraft((priceCents / 100).toFixed(2));
              setEditing(true);
            }}
            className="min-h-11 rounded-md px-2 text-[13px] font-medium text-ink-secondary underline underline-offset-4 transition-colors hover:bg-overlay hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright"
            aria-label={`Edit the price of ${partName}`}
            aria-expanded={false}
          >
            Edit
          </button>
        ) : null}
      </div>
      <p className={cn("break-words text-[13px] leading-5", underCost ? "text-warn" : "text-ink-secondary")}>
        {underCost ? `Under cost by ${formatMoney(costCents - priceCents)}` : `Cost ${formatMoney(costCents)}`}
      </p>
      {editing ? (
        <form
          id={formId}
          action={updatePartPriceAction}
          onSubmit={(event) => {
            const cents = parseMoneyToCents(draft);
            if (cents === null || cents === 0 || cents > 100000000) event.preventDefault();
          }}
          className="mt-3 min-w-0 border-t border-hairline pt-4"
        >
          <input type="hidden" name="part_id" value={partId} />
          <PriceFields inputId={inputId} partName={partName} draft={draft} costCents={costCents} onDraftChange={setDraft} onCancel={closeEditor} />
        </form>
      ) : null}
    </div>
  );
}

function PriceFields({
  inputId,
  partName,
  draft,
  costCents,
  onDraftChange,
  onCancel,
}: {
  inputId: string;
  partName: string;
  draft: string;
  costCents: number;
  onDraftChange: (value: string) => void;
  onCancel: () => void;
}) {
  const { pending } = useFormStatus();
  // Match the existing action's parser and bounds; under-cost prices remain allowed.
  const draftCents = parseMoneyToCents(draft);
  const invalid = draftCents === null || draftCents === 0 || draftCents > 100000000;
  const belowCost = !invalid && draftCents < costCents;
  const feedbackId = `${inputId}-feedback`;
  const feedback = invalid
    ? draftCents !== null && draftCents > 100000000
      ? "That price is out of range."
      : "Enter a price, for example 79.00."
    : belowCost
      ? `Under cost by ${formatMoney(costCents - draftCents)}. You can still save this price.`
      : `Margin ${formatMoney(draftCents - costCents)}`;

  return (
    <fieldset
      disabled={pending}
      aria-busy={pending}
      className="min-w-0 space-y-3 disabled:opacity-70"
      onKeyDown={(event) => {
        if (event.key === "Escape" && !pending) {
          event.preventDefault();
          onCancel();
        }
      }}
    >
      <FormField
        id={inputId}
        name="price"
        label="Sell price"
        hint="USD"
        value={draft}
        onChange={(event) => onDraftChange(event.target.value)}
        inputMode="decimal"
        autoComplete="off"
        autoFocus
        aria-label={`Sell price for ${partName}`}
        aria-invalid={invalid}
        aria-describedby={`${inputId}-hint ${feedbackId}`}
        className="figure w-full"
      />
      <p id={feedbackId} className={cn("text-[13px] leading-5", invalid ? "text-negative" : belowCost ? "text-warn" : "text-ink-secondary")} aria-live="polite">
        {feedback}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button type="submit" data-motion="primary" disabled={invalid || pending} className="primary min-h-11 rounded-md px-3 text-[13px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright" aria-live="polite">
          {pending ? "Saving..." : "Save"}
        </button>
        <button type="button" data-motion="secondary" onClick={onCancel} className="min-h-11 rounded-md bg-raised px-3 text-[13px] font-medium text-ink-secondary transition-colors hover:bg-overlay hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright">
          Cancel
        </button>
      </div>
    </fieldset>
  );
}
