import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { RepairJourney } from "@/components/landing/repair-journey";
import { RepairTree } from "@/components/landing/repair-tree";
import { TrackingQuestion } from "@/components/landing/tracking-question";
import { SiteFooter, SiteHeader } from "@/components/patchwork/site-frame";
import { SystemAlert } from "@/components/patchwork/system-alert";
import { DeviceStageMount } from "@/components/three/device-stage-mount";
import { RelativeTime } from "@/components/ui/relative-time";
import { StatusPill } from "@/components/workspace/ui";
import { formForCategory } from "@/lib/device-form";
import { DEVICE_CATEGORY_LABELS, formatDate, TICKET_STATUS_META } from "@/lib/repair/format";
import type { TicketStatus, TrackedTicket } from "@/lib/repair/types";
import { cn } from "@/lib/utils";

export type TrackingViewProps = {
  code: string;
  hasQuery: boolean;
  ticket: TrackedTicket | null;
  recordsDown: boolean;
  error?: string;
  isStaff: boolean;
};

/** Display only: callers own lookup, authentication, and error handling. */
const RAIL: TicketStatus[] = ["intake", "diagnosing", "waiting_parts", "in_repair", "ready"];

export function TrackingView({ code, hasQuery, ticket, recordsDown, error, isStaff }: TrackingViewProps) {
  const current = ticket ? RAIL.indexOf(ticket.status) : -1;
  const closed = ticket ? ["picked_up", "cancelled"].includes(ticket.status) : false;
  const stage = ticket?.status ?? "intake";
  const showResult = hasQuery || Boolean(error) || recordsDown;

  return (
    <main className="relative min-h-[100dvh] overflow-x-clip">
      <section className={showResult ? "tracker-result" : "tracker-hero"}>
        {!showResult && <RepairTree className="tracker-film" controlPosition="garden-playback" />}
        {!showResult && <div className="tracker-scrim" aria-hidden="true" />}
        <div className="atelier-frame relative">
          <SiteHeader
            className="atelier-header"
            back={isStaff ? { href: "/", label: "Back to workspace" } : undefined}
            action={{ href: isStaff ? "/" : "/login", label: isStaff ? "Open workspace" : "Staff sign in" }}
            showSignIn={false}
          />
          <div className={showResult ? "tracker-result-layout" : "tracker-layout"}>
            <form method="get" action="/track" className="tracker-docket rise">
              <div className="docket-top">
                <span>Repair tracking</span>
                <span>Customer copy</span>
              </div>
              <div className="docket-content">
                <h1>Track your repair</h1>
                <p className="docket-intro">Enter the code from your receipt to see the status and updates for your device.</p>
                <div className="docket-fields">
                  <label htmlFor="code">Tracking code</label>
                  <div className="docket-input-row">
                    <input id="code" name="code" defaultValue={code} placeholder="TRACK10041"
                      aria-describedby="tracking-code-help" autoComplete="off" autoCapitalize="characters"
                      spellCheck={false} required className="claim-code" />
                    <button type="submit" data-motion="primary" className="docket-submit">
                      Check status <ArrowRight size={18} aria-hidden="true" />
                    </button>
                  </div>
                  <p id="tracking-code-help">The ten characters beside your PW- ticket number.</p>
                </div>
              </div>
              <div className="docket-foot"><span>No account needed</span><span>Receipt code required</span></div>
            </form>
            {!showResult && (
              <div className="garden-note rise">
                <a href="#stages">View repair stages <span aria-hidden="true">↓</span></a>
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="atelier-frame relative">
        {recordsDown ? (
          <div className="pb-2">
            <SystemAlert title="Records are unreachable">
              We cannot check that code right now. Try again later or contact the shop with your ticket number.
            </SystemAlert>
          </div>
        ) : error || (hasQuery && !ticket) ? (
          <SystemAlert title={error ? "Request failed" : "No match"}>
            {error ||
              "No ticket matched that code. Check the ten characters on the receipt."}
          </SystemAlert>
        ) : null}

        {ticket ? (
          <div className="grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
            <section className="rounded-xl bg-panel p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <div className="min-w-0">
                  <p className="figure text-[13px] text-ink-secondary">{ticket.ticket_number}</p>
                  <h2 className="mt-1.5 break-words text-[24px] font-semibold leading-tight tracking-[-0.02em] text-ink sm:text-[28px]">
                    {ticket.device.brand} {ticket.device.model}
                  </h2>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1">
                  <StatusPill status={ticket.status} />
                  <Link
                    href="/track"
                    className="font-sans text-[13px] text-ink-secondary transition-colors hover:text-ink"
                  >
                    Track another code
                  </Link>
                </div>
              </div>

              <p className="mt-2 font-sans text-[14px] text-ink-secondary">
                {DEVICE_CATEGORY_LABELS[ticket.device.category] ?? ticket.device.category} · opened{" "}
                {formatDate(ticket.created_at)} · updated <RelativeTime value={ticket.updated_at} />
              </p>

              {/* The device, open or closed depending on where the repair is. */}
              <div className="relative mt-6">
                <div className="iris" />
                <div className="bench-ticks relative">
                  <DeviceStageMount
                    status={stage}
                    form={formForCategory(ticket.device.category)}
                    quality="high"
                    className="h-[260px] w-full sm:h-[320px]"
                    caption={`${TICKET_STATUS_META[ticket.status].label} · ${ticket.ticket_number}`}
                  />
                </div>
              </div>

              <div className="mt-6">
                <p className="font-sans text-[13px] font-medium text-ink-secondary">Progress</p>
                <ol aria-label="Repair stages" className="mt-2.5 grid grid-cols-5 gap-1.5">
                  {RAIL.map((status, index) => {
                    const reached = !closed && current >= index;
                    const blocked = status === "waiting_parts" && current === 2;
                    return (
                      <li key={status}>
                        <span
                          className={cn(
                            "block h-1",
                            blocked ? "bg-warn" : reached ? "bg-accent" : "bg-overlay",
                          )}
                          aria-hidden="true"
                        />
                        <span
                          className={cn(
                            "mt-2 block break-words font-sans text-[13px] leading-5",
                            reached ? "text-ink" : "text-ink-secondary",
                          )}
                        >
                          {TICKET_STATUS_META[status].label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                {closed ? (
                  <p className="mt-4 font-sans text-[14px] text-ink-secondary">
                    This repair is closed. Call the shop if you need it reopened.
                  </p>
                ) : null}
              </div>

              <div className="mt-6 border-t border-hairline pt-4">
                <p className="font-sans text-[13px] text-ink-secondary">What we are working on</p>
                <p className="mt-1.5 whitespace-pre-wrap break-words font-sans text-[14px] leading-6 text-ink">{ticket.issue}</p>
              </div>

              <p className="mt-4 font-sans text-[14px] leading-6 text-ink-secondary">
                Current stage: {TICKET_STATUS_META[ticket.status].label}.{" "}
                {TICKET_STATUS_META[ticket.status].description}
              </p>
            </section>

            <section className="rounded-xl bg-panel p-5 sm:p-6">
              <h2 className="font-sans text-[15px] font-semibold text-ink">Timeline</h2>
              <p className="mt-0.5 font-sans text-[13px] text-ink-secondary">
                Updates the bench shared with you.
              </p>
              {ticket.events.length === 0 ? (
                <p className="mt-4 font-sans text-[14px] text-ink-secondary">No updates yet.</p>
              ) : (
                <ol className="mt-5 space-y-5">
                  {ticket.events.map((event, index) => (
                    <li key={`${event.created_at}-${index}`} className="flex gap-3">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          {event.status ? <StatusPill status={event.status} /> : null}
                          <RelativeTime
                            value={event.created_at}
                            className="font-sans text-[13px] text-ink-secondary"
                          />
                        </div>
                        {event.body ? (
                          <p className="mt-1 whitespace-pre-wrap break-words font-sans text-[14px] leading-6 text-ink-secondary">
                            {event.body}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              )}
              <p className="mt-6 border-t border-hairline pt-4 font-sans text-[13px] leading-5 text-ink-secondary">
                Hi {ticket.customer_name}. If something looks wrong, call the shop and quote{" "}
                <span className="figure text-ink">{ticket.ticket_number}</span>.
              </p>
            </section>
          </div>
        ) : null}

        {!showResult && (
          <>
            <RepairJourney />
            <section className="tracker-questions" aria-labelledby="questions-heading">
              <div>
                <h2 id="questions-heading">Tracking help</h2>
                <p>Common questions about your tracking code and repair.</p>
              </div>
              <div className="question-list">
                <TrackingQuestion question="Where do I find my code?">Look for the ten-character tracking code on your intake receipt, next to your PW- ticket number. Enter the tracking code in the box above.</TrackingQuestion>
                <TrackingQuestion question="What if I’ve lost my receipt?">Contact the shop that took in your device. The team can help you find your repair record.</TrackingQuestion>
                <TrackingQuestion question="What does “waiting on parts” mean?">The team has identified what your device needs and is waiting for the replacement part. Check back here for the next update.</TrackingQuestion>
                <TrackingQuestion question="Do I need to make an account?">No. Your code gives you access to the status and customer updates for your repair. Staff notes and payment details stay private.</TrackingQuestion>
              </div>
            </section>
          </>
        )}

        <SiteFooter />
      </div>
    </main>
  );
}
