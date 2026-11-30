import type { Metadata } from "next";

import { TrackingView } from "@/components/landing/tracking-view";
import { getTrackedTicket, isRecordsUnavailable } from "@/lib/repair/queries";
import { getStaff } from "@/lib/repair/session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Track your repair",
  description: "Check repair progress with the tracking code from your intake receipt.",
};

type SearchParams = Promise<{ code?: string; error?: string }>;

export default async function TrackPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const code = params.code?.trim() ?? "";
  const hasQuery = Boolean(code);

  /* A tracker that dies on a bad code is a tracker nobody trusts. If the records
     are unreachable the customer gets the truth — "we cannot check right now" —
     not a lie ("no repair with that code") and not a stack trace. */
  let ticket = null;
  let staff = null;
  let recordsDown = false;

  try {
    [ticket, staff] = await Promise.all([
      hasQuery ? getTrackedTicket(code) : Promise.resolve(null),
      getStaff(),
    ]);
  } catch (error) {
    if (!isRecordsUnavailable(error)) throw error;
    recordsDown = true;
    console.error("[track] records unreachable:", error);
  }

  return (
    <TrackingView
      code={code}
      hasQuery={hasQuery}
      ticket={ticket}
      recordsDown={recordsDown}
      error={params.error}
      isStaff={Boolean(staff)}
    />
  );
}
