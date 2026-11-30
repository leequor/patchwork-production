import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type AlertTone = "error" | "success" | "info";

const TONES: Record<AlertTone, string> = {
  error: "bg-negative-soft text-negative-ink",
  success: "bg-positive-soft text-positive-ink",
  info: "bg-overlay text-ink",
};

export function Alert({
  tone = "info",
  children,
  className,
}: {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "pw-feedback rounded-lg px-4 py-3.5 font-sans text-[14px] leading-6",
        TONES[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}
