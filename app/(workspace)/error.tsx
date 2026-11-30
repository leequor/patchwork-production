"use client";
import { useEffect } from "react";
import { RecoveryPanel } from "@/components/patchwork/recovery-panel";

export default function WorkspaceError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[workspace]", error); }, [error]);
  return <div className="flex min-h-[60dvh] items-start py-6"><RecoveryPanel title="Unable to load workspace records" reference={error.digest} onRetry={reset} /></div>;
}
