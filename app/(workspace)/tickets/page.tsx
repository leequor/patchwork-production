import type { Metadata } from "next";
import Link from "next/link";

import { FormField } from "@/components/ui/form-field";
import { RelativeTime } from "@/components/ui/relative-time";
import { SelectField } from "@/components/workspace/form-controls";
import { MotionRow } from "@/components/workspace/motion-row";
import { EmptyState, Feedback, PageHeader, Panel, PanelHeader, PrimaryLink, PriorityPill, SecondaryLink, StatusPill } from "@/components/workspace/ui";
import { PRIORITY_META, TICKET_STATUS_META } from "@/lib/repair/format";
import { getStaffProfiles, getTickets } from "@/lib/repair/queries";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "@/lib/repair/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tickets" };

type SearchParams = Promise<{
  q?: string;
  status?: string;
  priority?: string;
  assigned?: string;
  notice?: string;
  error?: string;
}>;

export default async function TicketsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [tickets, staff] = await Promise.all([
    getTickets({ search: params.q, status: params.status, priority: params.priority, assigned: params.assigned }),
    getStaffProfiles(),
  ]);
  const active = Boolean(
    params.q ||
      (params.status && params.status !== "all") ||
      (params.priority && params.priority !== "all") ||
      (params.assigned && params.assigned !== "all"),
  );

  return (
    <div className="pw-page">
      <PageHeader
        title="Tickets"
        description="Find a repair, check its progress, or assign the next job."
        actions={<PrimaryLink href="/tickets/new">New ticket</PrimaryLink>}
      />
      <Feedback notice={params.notice} error={params.error} />
      <Panel className="mt-4 overflow-hidden">
        <PanelHeader
          title="Repair tickets"
          detail={tickets.length + " ticket" + (tickets.length === 1 ? "" : "s") + (active ? " matching filters" : " shown")}
        />
        <form action="/tickets" method="get" className="pw-toolbar pw-ticket-filters grid items-end gap-3 border-y border-hairline p-4 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.7fr)_1fr_1fr_1.1fr_auto]">
          <FormField id="ticket-search" name="q" label="Search tickets" type="search" defaultValue={params.q} placeholder="Ticket, customer, phone, device" />
          <SelectField id="ticket-status" name="status" label="Status" defaultValue={params.status ?? "all"}>
            <option value="all">All statuses</option>
            {TICKET_STATUSES.map((status) => <option key={status} value={status}>{TICKET_STATUS_META[status].label}</option>)}
          </SelectField>
          <SelectField id="ticket-priority" name="priority" label="Priority" defaultValue={params.priority ?? "all"}>
            <option value="all">All priorities</option>
            {TICKET_PRIORITIES.map((priority) => <option key={priority} value={priority}>{PRIORITY_META[priority].label}</option>)}
          </SelectField>
          <SelectField id="ticket-assigned" name="assigned" label="Technician" defaultValue={params.assigned ?? "all"}>
            <option value="all">Any technician</option>
            {staff.map((member) => <option key={member.id} value={member.id}>{member.full_name || member.email}</option>)}
          </SelectField>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2 xl:col-span-1">
            <button type="submit" data-motion="primary" className="primary inline-flex h-11 items-center justify-center rounded px-4 text-[14px] font-semibold">Apply filters</button>
            {active ? <SecondaryLink href="/tickets">Clear</SecondaryLink> : null}
          </div>
        </form>
        {tickets.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title={active ? "No matching tickets" : "No tickets yet"}
              body={active ? "Try another search or clear the filters to see all tickets." : "Create a ticket to record a customer's device and repair details."}
              action={active ? <SecondaryLink href="/tickets">Clear filters</SecondaryLink> : <PrimaryLink href="/tickets/new">New ticket</PrimaryLink>}
            />
          </div>
        ) : (
          <div className="pw-table-wrap overflow-x-auto">
            <table className="pw-table pw-table--stack w-full border-collapse text-left">
              <caption className="sr-only">Repair tickets with customer, status, priority, technician, and last update.</caption>
              <thead>
                <tr className="text-[13px] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-medium md:w-[32%]">Ticket and device</th>
                  <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Priority</th>
                  <th scope="col" className="px-4 py-3 font-medium">Technician</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Updated</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <MotionRow key={ticket.id} className="group border-t border-hairline transition-colors hover:bg-raised/60">
                    <td data-label="Ticket and device" className="pw-table-primary px-4 py-4 align-top">
                      <Link href={"/tickets/" + ticket.id} className="block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-bright">
                        <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <span className="mono-id text-[14px] font-medium underline decoration-hairline-strong underline-offset-4 group-hover:text-accent-bright">{ticket.ticket_number}</span>
                          <span className="mono-id text-[13px] text-ink-secondary">{ticket.public_code}</span>
                        </span>
                        <span className="mt-2 block text-[14px] font-semibold text-ink">{ticket.device.brand} {ticket.device.model}</span>
                        <span className="mt-1 line-clamp-2 max-w-[45ch] text-[13px] leading-5 text-ink-secondary">{ticket.issue}</span>
                      </Link>
                    </td>
                    <td data-label="Customer" className="px-4 py-4 align-top">
                      <Link href={"/tickets/" + ticket.id} className="flex min-h-11 items-start text-[14px] font-medium text-ink hover:text-accent-bright">{ticket.customer.full_name}</Link>
                      <span className="mt-1 block text-[13px] text-ink-secondary">{ticket.customer.phone}</span>
                    </td>
                    <td data-label="Status" className="px-4 py-4 align-top"><StatusPill status={ticket.status} /></td>
                    <td data-label="Priority" className="px-4 py-4 align-top"><PriorityPill priority={ticket.priority} /></td>
                    <td data-label="Technician" className="px-4 py-4 align-top text-[14px] text-ink-secondary">{ticket.assignee?.full_name || "Unassigned"}</td>
                    <td data-label="Updated" className="px-4 py-4 text-right align-top"><RelativeTime value={ticket.updated_at} className="text-[13px] text-ink-secondary" /></td>
                  </MotionRow>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
