import type { InputHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  labelExtra?: ReactNode;
  trailing?: ReactNode;
};

export function FormField({ id, label, hint, error, labelExtra, trailing, className, ...inputProps }: FormFieldProps) {
  const describedBy = [hint ? id + "-hint" : null, error ? id + "-error" : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className="pw-field space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <label htmlFor={id} className="text-[14px] font-medium text-ink">{label}</label>
        {labelExtra ? <span className="text-[13px] text-ink-secondary">{labelExtra}</span> : null}
      </div>
      <div className="relative">
        <input id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy}
          className={cn("field-inset h-11 w-full min-w-0 rounded-lg border border-hairline-strong bg-sunken px-3.5 text-[16px] text-ink transition-colors duration-150 placeholder:text-ink-tertiary hover:border-ink-faint focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright disabled:cursor-not-allowed disabled:opacity-55 read-only:text-ink-secondary", error ? "border-negative focus-visible:outline-negative" : null, trailing ? "pr-12" : null, className)}
          {...inputProps} />
        {trailing ? <span className="absolute inset-y-0 right-0 flex items-center">{trailing}</span> : null}
      </div>
      {hint ? <p id={id + "-hint"} className="text-[13px] leading-5 text-ink-secondary">{hint}</p> : null}
      {error ? <p id={id + "-error"} role="alert" className="text-[13px] leading-5 text-negative-ink">{error}</p> : null}
    </div>
  );
}
