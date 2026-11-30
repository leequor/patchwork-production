import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { TrackingView } from "@/components/landing/tracking-view";
import { PREVIEW_QUEUE } from "@/lib/preview/fixtures";
import type { TrackedTicket } from "@/lib/repair/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Customer tracking preview" };

export default async function TrackingPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  if (process.env.NEXT_PUBLIC_DESIGN_PREVIEW !== "true") notFound();

  const { state } = await searchParams;
  const source = PREVIEW_QUEUE[0];
  if (!source) notFound();

  // Project the public RPC shape explicitly. Internal record fields never reach the view.
  const ticket: TrackedTicket = {
    ticket_number: source.ticket_number,
    status: source.status,
    issue: source.issue,
    created_at: source.created_at,
    updated_at: source.updated_at,
    completed_at: source.completed_at,
    customer_name: source.customer.full_name.split(" ")[0],
    device: {
      category: source.device.category,
      brand: source.device.brand,
      model: source.device.model,
    },
    events: [
      { status: source.status, body: null, created_at: source.updated_at },
      { status: "intake", body: null, created_at: source.created_at },
    ],
  };
  const notFoundSample = state === "not-found";
  const unavailableSample = state === "unavailable";

  return (
    <>
      <aside className="border-b border-hairline bg-raised" aria-label="Design preview">
        <div className="atelier-frame flex flex-wrap items-center justify-between gap-3 py-4 text-[13px] leading-5">
          <div>
            <p className="font-semibold text-ink">Sample repair</p>
            <p className="mt-1 text-ink-secondary">Sample data only. The form opens the real tracking page.</p>
          </div>
          <Link href="/design-preview" className="inline-flex min-h-11 items-center rounded-md px-3 font-medium text-ink underline underline-offset-4 hover:bg-overlay">Back to preview</Link>
        </div>
      </aside>
      <TrackingView
        code={notFoundSample ? "NO-MATCH" : source.public_code}
        hasQuery
        ticket={notFoundSample || unavailableSample ? null : ticket}
        recordsDown={unavailableSample}
        isStaff={false}
      />
    </>
  );
}
