"use client";
import Link from "next/link";
import { RotateCw, TriangleAlert } from "lucide-react";

export function RecoveryPanel({ title = "Unable to load this page", description = "Try again. If the problem continues, check the system status or contact your manager.", reference, onRetry }: { title?: string; description?: string; reference?: string; onRetry?: () => void }) {
  return <section className="recovery-card">
    <TriangleAlert size={24} className="text-negative" aria-hidden="true" />
    <h1>{title}</h1>
    <p>{description}</p>
    <div className="recovery-actions">
      {onRetry ? <button type="button" data-motion="retry" className="primary" onClick={onRetry}><RotateCw size={16} aria-hidden="true" />Try again</button> : <Link href="/track" className="primary">Track a repair</Link>}
      <Link href="/status" data-motion="secondary" className="bg-raised text-ink">System status</Link>
    </div>
    {reference ? <p className="!mt-7 !text-[13px]">Error reference: <code className="font-mono">{reference}</code></p> : null}
  </section>;
}
