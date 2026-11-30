"use client";
import { useEffect } from "react";
import { RecoveryPanel } from "@/components/patchwork/recovery-panel";

export default function ErrorBoundary({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error("[error boundary]", error); }, [error]);
  return <main className="mx-auto flex min-h-[100dvh] w-full max-w-[760px] items-center px-5 py-12 sm:px-8"><RecoveryPanel reference={error.digest} onRetry={reset} /></main>;
}
