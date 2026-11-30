import Link from "next/link";
import { notFound } from "next/navigation";

import {
  addTicketNoteAction,
  addTicketPartAction,
  createInvoiceAction,
  markInvoicePaidAction,
  updateTicketDetailsAction,
  updateTicketStatusAction,
} from "@/app/actions/repair";
import { FormField } from "@/components/ui/form-field";
import { RelativeTime } from "@/components/ui/relative-time";
import { SubmitButton } from "@/components/ui/submit-button";
import { CopyButton } from "@/components/workspace/copy-button";
import { SelectField, TextAreaField } from "@/components/workspace/form-controls";
import {
  Feedback,
  InvoicePill,
  PageHeader,
  Panel,
  PanelHeader,
  PrimaryLink,
  PriorityPill,
  SecondaryLink,
  StatusPill,
} from "@/components/workspace/ui";
import {
  DEVICE_CATEGORY_LABELS,
  formatDate,
  formatMoney,
  PRIORITY_META,
  TICKET_STATUS_META,
} from "@/lib/repair/format";
import { getInventory, getStaffProfiles, getTicketDetail } from "@/lib/repair/queries";
import { getStaff as getCurrentStaff } from "@/lib/repair/session";
import { TICKET_PRIORITIES, TICKET_STATUSES, type TicketStatus } from "@/lib/repair/types";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
};

export default async function TicketDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const query = await searchParams;
  const [ticket, staff, parts, currentStaff] = await Promise.all([
    getTicketDetail(id),
    getStaffProfiles(),
    getInventory(),
    getCurrentStaff(),
  ]);

  if (!ticket) notFound();

  const partsTotal = ticket.parts.reduce(
    (total, part) => total + part.quantity * part.unit_price_cents,
    0,
  );
  const subtotal = ticket.labour_cents + partsTotal;
  const tax = Math.round(subtotal * 0.12);
  const total = subtotal + tax;
  const invoice = ticket.invoice;
  const canAddPart = parts.some((part) => part.stock > 0);
  const canManageInvoices = currentStaff?.role !== "user";
  const railStatuses: TicketStatus[] = TICKET_STATUSES.filter((status) => status !== "cancelled");
  const stageIndex = railStatuses.indexOf(ticket.status);

  return (
    <div className="pw-page">
      <div className="pw-toolbar mb-4 flex flex-wrap items-center justify-between gap-3">
        <SecondaryLink href="/tickets">All tickets</SecondaryLink>
        <div className="flex flex-wrap items-center gap-2 [&>button]:min-h-11 [&>button]:rounded-md [&>button]:px-3">
          <CopyButton value={ticket.public_code} label="Copy code" />
          <PrimaryLink href="/tickets/new">New ticket</PrimaryLink>
        </div>
      </div>
      <Feedback notice={query.notice} error={query.error} />
      <PageHeader
        title={ticket.ticket_number}
        description={`${ticket.device.brand} ${ticket.device.model}`}
        actions={<><StatusPill status={ticket.status} /><PriorityPill priority={ticket.priority} /></>}
      />
      <dl className="pw-summary mt-3 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5 text-[13px] sm:grid-cols-3 xl:grid-cols-5">
        <div>
          <dt className="text-ink-secondary">Technician</dt>
          <dd className="mt-1 break-words font-medium text-ink">{ticket.assignee?.full_name || "Unassigned"}</dd>
        </div>
        <div>
          <dt className="text-ink-secondary">Target date</dt>
          <dd className="mt-1 font-medium text-ink">{formatDate(ticket.due_at)}</dd>
        </div>
        <div>
          <dt className="text-ink-secondary">Estimate</dt>
          <dd className="figure mt-1 text-ink">{formatMoney(ticket.estimate_cents)}</dd>
        </div>
        <div>
          <dt className="text-ink-secondary">Opened</dt>
          <dd className="mt-1 text-ink"><RelativeTime value={ticket.created_at} /></dd>
        </div>
        <div>
          <dt className="text-ink-secondary">Tracking code</dt>
          <dd className="figure mt-1 break-all text-ink">{ticket.public_code}</dd>
        </div>
      </dl>
      <ol className="pw-repair-stages mt-5 flex flex-wrap gap-1.5" aria-label="Repair stage">
        {railStatuses.map((status, index) => {
          const done = index < stageIndex;
          const current = index === stageIndex;
          return (
            <li key={status} className={cn("flex min-h-9 items-center gap-2 rounded-md px-3 text-[13px]", current ? "bg-overlay font-semibold text-ink" : "text-ink-secondary")}>
              <span className={cn("h-1.5 w-1.5 rounded-full", current ? "bg-accent" : done ? "bg-ink-secondary" : "bg-hairline-strong")} aria-hidden="true" />
              <span aria-current={current ? "step" : undefined}>{TICKET_STATUS_META[status].label}</span>
            </li>
          );
        })}
      </ol>

      <div className="pw-detail-layout mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel className="min-w-0 xl:col-start-2 xl:row-start-1">
          <PanelHeader title="Update status" detail="Record the repair’s current status." />
          <form action={updateTicketStatusAction} className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
            <input type="hidden" name="ticket_id" value={ticket.id} />
            <SelectField id="status" name="status" label="Move status" defaultValue={ticket.status}>
              {TICKET_STATUSES.map((status) => (
                <option key={status} value={status}>{TICKET_STATUS_META[status].label}</option>
              ))}
            </SelectField>
            <TextAreaField id="note" name="note" label="Status note" hint="Optional" placeholder="What changed?" className="min-h-[80px]" />
            <SubmitButton pendingText="Updating..." className="w-full">Update status</SubmitButton>
          </form>
        </Panel>

        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          <Panel>
            <PanelHeader title="Repair brief" />
            <dl className="grid gap-x-6 gap-y-5 px-5 pb-5 sm:grid-cols-2 sm:px-6 sm:pb-6">
              <div className="min-w-0">
                <dt className="text-[13px] text-ink-secondary">Customer</dt>
                <dd className="mt-1 text-[14px] leading-6">
                  <Link href={`/customers/${ticket.customer.id}`} className="break-words font-medium text-ink underline underline-offset-4 hover:text-accent-bright">{ticket.customer.full_name}</Link>
                  <span className="mt-1 block text-[13px] text-ink-secondary">{ticket.customer.phone}</span>
                  {ticket.customer.email ? <span className="block break-all text-[13px] text-ink-secondary">{ticket.customer.email}</span> : null}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="text-[13px] text-ink-secondary">Device</dt>
                <dd className="mt-1 break-words text-[14px] font-medium leading-6 text-ink">
                  {ticket.device.brand} {ticket.device.model}
                  <span className="mt-1 block text-[13px] font-normal text-ink-secondary">{DEVICE_CATEGORY_LABELS[ticket.device.category] ?? ticket.device.category}</span>
                  {ticket.device.serial ? <span className="figure block break-all text-[13px] font-normal text-ink-secondary">{ticket.device.serial}</span> : null}
                </dd>
              </div>
            </dl>
            <div className="space-y-5 border-t border-hairline px-5 py-5 sm:px-6 sm:py-6">
              <section aria-labelledby="reported-issue-heading">
                <h3 id="reported-issue-heading" className="text-[13px] font-semibold text-ink-secondary">Reported issue</h3>
                <p className="mt-2 max-w-[72ch] whitespace-pre-wrap break-words text-[14px] leading-6 text-ink">{ticket.issue}</p>
              </section>
              <section aria-labelledby="diagnosis-heading">
                <h3 id="diagnosis-heading" className="text-[13px] font-semibold text-ink-secondary">Diagnosis</h3>
                <p className="mt-2 max-w-[72ch] whitespace-pre-wrap break-words text-[14px] leading-6 text-ink">{ticket.diagnosis || "No diagnosis recorded yet."}</p>
              </section>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Timeline" detail="Status changes and notes, newest first." />
            <form action={addTicketNoteAction} className="pw-form-section space-y-3 border-b border-hairline px-5 pb-5 sm:px-6 sm:pb-6">
              <input type="hidden" name="ticket_id" value={ticket.id} />
              <TextAreaField id="body" name="body" label="Bench note" placeholder="Repair progress or information for the customer." />
              <div className="pw-form-actions flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[13px] leading-5 text-ink-secondary">
                  <input type="checkbox" name="customer_visible" defaultChecked className="h-4 w-4 shrink-0 rounded border-hairline bg-canvas accent-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright" />
                  Show this note to the customer
                </label>
                <SubmitButton pendingText="Saving..." className="sm:w-auto sm:shrink-0">Add note</SubmitButton>
              </div>
            </form>
            <ol className="pw-record-list divide-y divide-hairline">
              {ticket.events.length === 0 ? (
                <li className="px-5 py-5 text-[14px] leading-6 text-ink-secondary">No activity recorded.</li>
              ) : ticket.events.map((event) => (
                <li key={event.id} className="px-5 py-5 sm:px-6">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px]">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                      <span className="break-words font-medium text-ink">{event.actor?.full_name || "System"}</span>
                      {event.status ? <StatusPill status={event.status} /> : null}
                    </div>
                    <RelativeTime value={event.created_at} className="text-ink-secondary" />
                  </div>
                  {event.body ? <p className="mt-2 max-w-[72ch] whitespace-pre-wrap break-words text-[14px] leading-6 text-ink">{event.body}</p> : null}
                  {event.is_customer_visible ? <p className="mt-2 text-[13px] text-ink-secondary">Customer visible</p> : null}
                </li>
              ))}
            </ol>
          </Panel>

          <Panel>
            <PanelHeader title="Parts" detail={`${ticket.parts.length} on this repair · ${formatMoney(partsTotal)}`} />
            {ticket.parts.length === 0 ? (
              <p className="px-5 pb-5 text-[14px] leading-6 text-ink-secondary">No parts attached yet.</p>
            ) : (
              <ul className="pw-record-list divide-y divide-hairline">
                {ticket.parts.map((part) => (
                  <li key={part.part.id} className="flex items-start justify-between gap-4 px-5 py-4 sm:px-6">
                    <div className="min-w-0">
                      <p className="break-words text-[14px] font-medium leading-6 text-ink">{part.part.name}</p>
                      <p className="mt-1 text-[13px] leading-5 text-ink-secondary"><span className="figure break-all">{part.part.sku}</span> · {part.quantity} × {formatMoney(part.unit_price_cents)}</p>
                    </div>
                    <p className="figure shrink-0 text-[14px] leading-6 text-ink">{formatMoney(part.quantity * part.unit_price_cents)}</p>
                  </li>
                ))}
              </ul>
            )}
            <form action={addTicketPartAction} className="pw-form-section grid gap-4 border-t border-hairline px-5 py-5 sm:grid-cols-[minmax(0,1fr)_5rem] sm:px-6">
              <input type="hidden" name="ticket_id" value={ticket.id} />
              <SelectField id="part_id" name="part_id" label="Add a part" defaultValue="">
                <option value="">Choose inventory part</option>
                {parts.map((part) => (
                  <option key={part.id} value={part.id} disabled={part.stock < 1}>{part.name} · {part.stock} in stock · {formatMoney(part.price_cents)}</option>
                ))}
              </SelectField>
              <FormField id="quantity" name="quantity" type="number" min={1} defaultValue={1} label="Qty" />
              <div className="pw-form-actions flex justify-end sm:col-span-2"><SubmitButton pendingText="Adding..." className="sm:w-auto">Add part</SubmitButton></div>
            </form>
            {!canAddPart ? <p className="px-5 pb-5 text-[13px] leading-5 text-warn">No parts have stock. Restock from the inventory page first.</p> : null}
          </Panel>
        </div>

        <aside className="min-w-0 space-y-6 xl:col-start-2 xl:row-start-2">
          <Panel>
            <PanelHeader title="Invoice" detail={invoice ? invoice.invoice_number : "Not generated yet"} action={invoice ? <InvoicePill status={invoice.status} /> : undefined} />
            <dl className="space-y-3 px-5 pb-4 text-[14px] sm:px-6">
              <Row label="Labour" value={formatMoney(invoice?.labour_cents ?? ticket.labour_cents)} />
              <Row label="Parts" value={formatMoney(invoice?.parts_cents ?? partsTotal)} />
              <Row label="Tax (12%)" value={formatMoney(invoice?.tax_cents ?? tax)} />
            </dl>
            <div className="mx-5 flex items-center justify-between gap-4 border-t border-hairline py-4 text-[15px] font-semibold text-ink sm:mx-6">
              <span>Total</span><span className="figure">{formatMoney(invoice?.total_cents ?? total)}</span>
            </div>
            <div className="px-5 pb-5 sm:px-6 sm:pb-6">
              {invoice ? (
                invoice.status === "paid" ? (
                  <p className="text-[13px] leading-5 text-positive">Paid {formatDate(invoice.paid_at)}</p>
                ) : canManageInvoices ? (
                  <form action={markInvoicePaidAction}>
                    <input type="hidden" name="invoice_id" value={invoice.id} />
                    <input type="hidden" name="return_to" value={`/tickets/${ticket.id}`} />
                    <SubmitButton pendingText="Recording..." className="w-full">Mark paid + collected</SubmitButton>
                  </form>
                ) : <p className="text-[13px] leading-5 text-ink-secondary">Awaiting manager collection.</p>
              ) : canManageInvoices ? (
                <form action={createInvoiceAction}>
                  <input type="hidden" name="ticket_id" value={ticket.id} />
                  <SubmitButton pendingText="Generating..." className="w-full">Generate invoice</SubmitButton>
                </form>
              ) : <p className="text-[13px] leading-5 text-ink-secondary">A manager generates the invoice when the repair is ready.</p>}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Repair details" detail="Assignment, pricing, and diagnosis." />
            <form action={updateTicketDetailsAction} className="pw-form-section space-y-5 px-5 pb-5 sm:px-6 sm:pb-6">
              <input type="hidden" name="ticket_id" value={ticket.id} />
              <div className="space-y-4">
                <SelectField id="priority" name="priority" label="Priority" defaultValue={ticket.priority}>
                  {TICKET_PRIORITIES.map((priority) => <option key={priority} value={priority}>{PRIORITY_META[priority].label}</option>)}
                </SelectField>
                <SelectField id="assigned_to" name="assigned_to" label="Technician" defaultValue={ticket.assigned_to ?? ""}>
                  <option value="">Unassigned</option>
                  {staff.map((member) => <option key={member.id} value={member.id}>{member.full_name || member.email}</option>)}
                </SelectField>
              </div>
              <div className="grid gap-4 border-t border-hairline pt-5 sm:grid-cols-2 xl:grid-cols-1">
                <FormField id="estimate" name="estimate" label="Estimate" hint="USD" defaultValue={(ticket.estimate_cents / 100).toFixed(2)} inputMode="decimal" />
                <FormField id="labour" name="labour" label="Labour" hint="USD" defaultValue={(ticket.labour_cents / 100).toFixed(2)} inputMode="decimal" />
              </div>
              <FormField id="due_at" name="due_at" type="date" label="Target date" hint="Optional" defaultValue={ticket.due_at ?? ""} />
              <TextAreaField id="diagnosis" name="diagnosis" label="Diagnosis" defaultValue={ticket.diagnosis ?? ""} placeholder="Findings and required repairs." />
              <SubmitButton pendingText="Saving..." className="w-full">Save details</SubmitButton>
            </form>
          </Panel>

          <Panel>
            <PanelHeader title="Customer" action={<Link href={`/customers/${ticket.customer.id}`} className="inline-flex min-h-11 items-center text-[13px] font-medium text-ink-secondary underline underline-offset-4 hover:text-ink">Open profile</Link>} />
            <div className="space-y-4 px-5 pb-5 text-[14px] leading-6 sm:px-6 sm:pb-6">
              <div className="min-w-0">
                <p className="break-words font-medium text-ink">{ticket.customer.full_name}</p>
                <p className="mt-1 text-[13px] text-ink-secondary">{ticket.customer.phone}</p>
                {ticket.customer.email ? <p className="break-all text-[13px] text-ink-secondary">{ticket.customer.email}</p> : null}
              </div>
              <div className="border-t border-hairline pt-4">
                <p className="text-[13px] text-ink-secondary">Device</p>
                <p className="mt-1 break-words text-ink">{ticket.device.brand} {ticket.device.model}</p>
                <p className="mt-1 break-words text-[13px] text-ink-secondary"><span className={ticket.device.serial ? "figure" : undefined}>{ticket.device.serial || "No serial"}</span>{ticket.device.color ? ` · ${ticket.device.color}` : ""}</p>
              </div>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-ink-secondary">{label}</dt>
      <dd className="figure text-ink">{value}</dd>
    </div>
  );
}
