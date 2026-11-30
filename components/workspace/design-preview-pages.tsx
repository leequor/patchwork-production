import Link from "next/link";
import type { ReactNode } from "react";

import { RelativeTime } from "@/components/ui/relative-time";
import { DEVICE_CATEGORY_LABELS, PRIORITY_META, TICKET_STATUS_META, formatDate, formatMoney, isOpenStatus } from "@/lib/repair/format";
import { FormField } from "@/components/ui/form-field";
import { SelectControl, SelectField, TextAreaField } from "./form-controls";
import { Minus, Plus } from "lucide-react";
import { TICKET_STATUSES, type Part, type TicketRow } from "@/lib/repair/types";
import { previewHref } from "@/lib/preview/navigation";
import { initials } from "@/lib/utils";
import { PREVIEW_QUEUE } from "@/lib/preview/fixtures";

import {
  EmptyState,
  InvoicePill,
  PageHeader,
  Panel,
  PanelHeader,
  PrimaryLink,
  PriorityPill,
  SecondaryLink,
  StatusPill,
} from "./ui";

const PREVIEW_PARTS: Part[] = [
  {
    id: "preview-part-screen",
    sku: "DSP-IP15P",
    name: "iPhone 15 Pro display assembly",
    category: "screen",
    stock: 4,
    reorder_level: 2,
    cost_cents: 11800,
    price_cents: 17900,
    supplier: "Northstar Components",
    created_at: "2026-10-12T09:00:00.000Z",
    updated_at: "2026-11-25T12:00:00.000Z",
  },
  {
    id: "preview-part-battery",
    sku: "BAT-IP14",
    name: "iPhone 14 replacement battery",
    category: "battery",
    stock: 2,
    reorder_level: 3,
    cost_cents: 3600,
    price_cents: 6900,
    supplier: "Aperture Supply",
    created_at: "2026-09-06T09:00:00.000Z",
    updated_at: "2026-11-27T08:00:00.000Z",
  },
  {
    id: "preview-part-port",
    sku: "USBC-SW-OLED",
    name: "Switch OLED USB-C port",
    category: "charging",
    stock: 1,
    reorder_level: 2,
    cost_cents: 1800,
    price_cents: 4200,
    supplier: "Northstar Components",
    created_at: "2026-10-21T09:00:00.000Z",
    updated_at: "2026-11-26T14:00:00.000Z",
  },
  {
    id: "preview-part-keyboard",
    sku: "KB-XPS13-23",
    name: "XPS 13 keyboard assembly",
    category: "keyboard",
    stock: 8,
    reorder_level: 2,
    cost_cents: 7400,
    price_cents: 11200,
    supplier: "Aperture Supply",
    created_at: "2026-09-19T09:00:00.000Z",
    updated_at: "2026-11-21T14:00:00.000Z",
  },
  {
    id: "preview-part-adhesive",
    sku: "ADH-ROLL-02",
    name: "Display adhesive strips, 10 pack",
    category: "supplies",
    stock: 14,
    reorder_level: 5,
    cost_cents: 950,
    price_cents: 1800,
    supplier: "Bench Supply Co.",
    created_at: "2026-08-03T09:00:00.000Z",
    updated_at: "2026-11-18T14:00:00.000Z",
  },
];

const PREVIEW_TEAM = [
  { id: "preview-staff-owner", name: "Alex Moreau", email: "alex@luckypatcher.test", role: "superadmin", open: 4, active: 2 },
  { id: "preview-staff-deniz", name: "Deniz Kaya", email: "deniz@luckypatcher.test", role: "admin", open: 3, active: 2 },
  { id: "preview-staff-priya", name: "Priya Raman", email: "priya@luckypatcher.test", role: "user", open: 2, active: 1 },
] as const;

const PREVIEW_INVOICES = [
  { number: "INV-1062", ticket: PREVIEW_QUEUE[3], status: "paid" as const, total: 46000, issued: "2026-11-26T09:00:00.000Z" },
  { number: "INV-1061", ticket: PREVIEW_QUEUE[0], status: "sent" as const, total: 24900, issued: "2026-11-25T13:30:00.000Z" },
  { number: "INV-1060", ticket: PREVIEW_QUEUE[2], status: "draft" as const, total: 12000, issued: "2026-11-24T10:15:00.000Z" },
];

const CUSTOMER_TICKETS = Array.from(
  new Map(PREVIEW_QUEUE.map((ticket) => [ticket.customer.id, ticket])).values(),
);

function ReadOnlyButton({ children, secondary = false }: { children: ReactNode; secondary?: boolean }) {
  return <button type="button" disabled className={(secondary ? "bg-raised text-ink-secondary" : "primary") + " inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded px-4 text-[14px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"}>{children}</button>;
}

function SampleNotice() {
  return <p className="mb-4 rounded-lg bg-raised px-4 py-3 text-[13px] leading-5 text-ink-secondary">Sample data. Read-only preview; changes are disabled.</p>;
}

function TicketList() {
  const tickets = PREVIEW_QUEUE.slice(0, 7);
  const staff = Array.from(new Map(PREVIEW_QUEUE.flatMap((ticket) => ticket.assignee ? [[ticket.assignee.id, ticket.assignee] as const] : [])).values());
  return (
    <div className="pw-page">
      <SampleNotice />
      <PageHeader title="Tickets" description="Find a repair, check its progress, or assign the next job." actions={<PrimaryLink href={previewHref("/tickets/new")}>New ticket</PrimaryLink>} />
      <Panel className="mt-4 overflow-hidden">
        <PanelHeader title="Repair tickets" detail={tickets.length + " sample tickets shown"} />
        <div className="pw-toolbar pw-ticket-filters grid items-end gap-3 border-y border-hairline p-4 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.7fr)_1fr_1fr_1.1fr_auto]">
          <FormField id="sample-ticket-search" label="Search tickets" type="search" placeholder="Ticket, customer, phone, device" value="" readOnly />
          <SelectField id="sample-ticket-status" label="Status" value="all" disabled><option value="all">All statuses</option></SelectField>
          <SelectField id="sample-ticket-priority" label="Priority" value="all" disabled><option value="all">All priorities</option></SelectField>
          <SelectField id="sample-ticket-technician" label="Technician" value="all" disabled><option value="all">Any technician</option>{staff.map((member) => <option key={member.id} value={member.id}>{member.full_name || member.email}</option>)}</SelectField>
          <div className="sm:col-span-2 xl:col-span-1"><ReadOnlyButton>Apply filters</ReadOnlyButton></div>
        </div>
        <div className="pw-table-wrap overflow-x-auto">
          <table className="pw-table pw-table--stack w-full border-collapse text-left">
            <caption className="sr-only">Sample repair tickets with customer, status, priority, technician, and last update.</caption>
            <thead><tr className="text-[13px] text-ink-secondary">
              <th scope="col" className="px-4 py-3 font-medium md:w-[32%]">Ticket and device</th><th scope="col" className="px-4 py-3 font-medium">Customer</th><th scope="col" className="px-4 py-3 font-medium">Status</th><th scope="col" className="px-4 py-3 font-medium">Priority</th><th scope="col" className="px-4 py-3 font-medium">Technician</th><th scope="col" className="px-4 py-3 text-right font-medium">Updated</th>
            </tr></thead>
            <tbody>{tickets.map((ticket) => (
              <tr key={ticket.id} className="group border-t border-hairline transition-colors hover:bg-raised/60">
                <td data-label="Ticket and device" className="pw-table-primary px-4 py-4 align-top">
                  <Link href={previewHref("/tickets/" + ticket.id)} className="block rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-bright">
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1"><span className="mono-id text-[14px] font-medium underline decoration-hairline-strong underline-offset-4 group-hover:text-accent-bright">{ticket.ticket_number}</span><span className="mono-id text-[13px] text-ink-secondary">{ticket.public_code}</span></span>
                    <span className="mt-2 block text-[14px] font-semibold text-ink">{ticket.device.brand} {ticket.device.model}</span><span className="mt-1 line-clamp-2 max-w-[45ch] text-[13px] leading-5 text-ink-secondary">{ticket.issue}</span>
                  </Link>
                </td>
                <td data-label="Customer" className="px-4 py-4 align-top"><Link href={previewHref("/tickets/" + ticket.id)} className="flex min-h-11 items-start text-[14px] font-medium text-ink hover:text-accent-bright">{ticket.customer.full_name}</Link><span className="mt-1 block text-[13px] text-ink-secondary">{ticket.customer.phone}</span></td>
                <td data-label="Status" className="px-4 py-4 align-top"><StatusPill status={ticket.status} /></td><td data-label="Priority" className="px-4 py-4 align-top"><PriorityPill priority={ticket.priority} /></td>
                <td data-label="Technician" className="px-4 py-4 align-top text-[14px] text-ink-secondary">{ticket.assignee?.full_name || "Unassigned"}</td>
                <td data-label="Updated" className="px-4 py-4 text-right align-top"><RelativeTime value={ticket.updated_at} className="text-[13px] text-ink-secondary" /></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function CustomerList() {
  const customers = CUSTOMER_TICKETS.slice(0, 7);
  return (
    <div className="pw-page">
      <SampleNotice />
      <PageHeader title="Customers" description="Contact details, devices, and repair history in one place." actions={<PrimaryLink href={previewHref("/customers/new")}>New customer</PrimaryLink>} />
      <Panel className="mt-4 overflow-hidden">
        <PanelHeader title="Customer directory" detail={customers.length + " sample customers shown"} />
        <div className="pw-toolbar flex flex-wrap items-end gap-3 border-y border-hairline p-4"><div className="min-w-0 basis-full sm:basis-auto sm:flex-1"><FormField id="sample-customer-search" label="Search customers" type="search" placeholder="Name, email, phone, or company" value="" readOnly /></div><ReadOnlyButton>Search</ReadOnlyButton></div>
        <div className="pw-table-wrap overflow-x-auto">
          <table className="pw-table pw-table--stack w-full border-collapse text-left">
            <caption className="sr-only">Sample customer directory. Counts come from the sample repair records.</caption>
            <thead><tr className="text-[13px] text-ink-secondary"><th scope="col" className="px-4 py-3 font-medium md:w-[42%]">Customer</th><th scope="col" className="px-4 py-3 font-medium">Company</th><th scope="col" className="px-4 py-3 text-right font-medium">Devices</th><th scope="col" className="px-4 py-3 text-right font-medium">Open tickets</th><th scope="col" className="px-4 py-3 text-right font-medium">All tickets</th></tr></thead>
            <tbody>{customers.map((ticket) => {
              const repairs = PREVIEW_QUEUE.filter((row) => row.customer.id === ticket.customer.id);
              const devices = new Set(repairs.map((row) => row.device.id)).size;
              return (
                <tr key={ticket.customer.id} className="group border-t border-hairline transition-colors hover:bg-raised/60">
                  <td data-label="Customer" className="pw-table-primary px-4 py-4 align-top">
                    <Link href={previewHref("/customers/" + ticket.customer.id)} className="flex min-w-0 items-start gap-3 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-bright">
                      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-raised text-[14px] font-semibold text-ink">{initials(ticket.customer.full_name)}</span>
                      <span className="min-w-0"><span className="block break-words text-[14px] font-semibold text-ink underline decoration-hairline-strong underline-offset-4 group-hover:text-accent-bright">{ticket.customer.full_name}</span><span className="mt-1 block text-[13px] text-ink-secondary">{ticket.customer.phone}</span>{ticket.customer.email ? <span className="mt-0.5 block break-all text-[13px] text-ink-secondary">{ticket.customer.email}</span> : null}</span>
                    </Link>
                  </td>
                  <td data-label="Company" className="px-4 py-4 align-top text-[14px] text-ink-secondary">—</td><td data-label="Devices" className="px-4 py-4 text-right align-top text-[14px] tabular-nums text-ink">{devices}</td><td data-label="Open tickets" className="px-4 py-4 text-right align-top text-[14px] font-semibold tabular-nums text-ink">{repairs.filter((row) => isOpenStatus(row.status)).length}</td><td data-label="All tickets" className="px-4 py-4 text-right align-top text-[14px] tabular-nums text-ink-secondary">{repairs.length}</td>
                </tr>
              );
            })}</tbody>
          </table>
        </div>
      </Panel>
    </div>
  );
}

function InventoryPage() {
  const lowStock = PREVIEW_PARTS.filter((part) => part.stock <= part.reorder_level).length;
  const stockValue = PREVIEW_PARTS.reduce((sum, part) => sum + part.stock * part.cost_cents, 0);
  return (
    <div className="pw-page">
      <SampleNotice />
      <PageHeader title="Inventory" description="Check stock, update part prices, and review price history." actions={<ReadOnlyButton>Add part</ReadOnlyButton>} />
      <Panel className="mt-4 overflow-hidden">
        <PanelHeader title="Parts" detail={PREVIEW_PARTS.length + " sample parts shown"} />
        <div className="pw-toolbar flex flex-wrap items-end gap-3 border-y border-hairline p-4"><div className="min-w-0 basis-full sm:basis-auto sm:flex-1"><FormField id="sample-inventory-search" label="Search inventory" type="search" placeholder="Part, SKU, category, or supplier" value="" readOnly /></div><ReadOnlyButton>Search</ReadOnlyButton></div>
        <div className="pw-table-wrap overflow-x-auto">
          <table className="pw-table pw-table--stack w-full border-collapse text-left">
            <caption className="sr-only">Sample parts, stock, reorder levels, pricing, and disabled stock adjustments.</caption>
            <thead><tr className="text-[13px] text-ink-secondary"><th scope="col" className="px-4 py-3 font-medium md:w-[34%]">Part</th><th scope="col" className="px-4 py-3 text-right font-medium">In stock</th><th scope="col" className="px-4 py-3 text-right font-medium">Reorder at</th><th scope="col" className="px-4 py-3 font-medium">Price and history</th><th scope="col" className="px-4 py-3 text-right font-medium">Adjust stock</th></tr></thead>
            <tbody>{PREVIEW_PARTS.map((part) => (
              <tr key={part.id} className="border-t border-hairline transition-colors hover:bg-raised/60">
                <td data-label="Part" className="pw-table-primary px-4 py-4 align-top"><p className="text-[14px] font-semibold text-ink">{part.name}</p><p className="mt-1 text-[13px] text-ink-secondary"><span className="mono-id">{part.sku}</span><span className="ml-2 capitalize">{part.category}</span></p><p className="mt-1 text-[13px] text-ink-secondary">{part.supplier}</p>{part.stock <= part.reorder_level ? <p className="mt-2 text-[13px] font-medium text-warn">{part.stock === 0 ? "Out of stock" : "Reorder needed"}</p> : null}</td>
                <td data-label="In stock" className="px-4 py-4 text-right align-top text-[14px] font-semibold tabular-nums text-ink">{part.stock}</td><td data-label="Reorder at" className="px-4 py-4 text-right align-top text-[14px] tabular-nums text-ink-secondary">{part.reorder_level}</td>
                <td data-label="Price and history" className="px-4 py-4 align-top"><div className="flex flex-wrap items-center gap-2"><span className="figure text-[14px] text-ink">{formatMoney(part.price_cents)}</span><ReadOnlyButton secondary>Reprice</ReadOnlyButton></div><p className="mt-1 text-[13px] text-ink-secondary">Cost <span className="figure">{formatMoney(part.cost_cents)}</span></p><details className="mt-2"><summary className="flex min-h-11 cursor-pointer items-center text-[13px] text-ink-secondary underline decoration-hairline-strong underline-offset-4">Price history</summary><p className="pb-2 text-[13px] leading-5 text-ink-secondary">No price changes in this sample.</p></details></td>
                <td data-label="Adjust stock" className="pw-table-actions px-4 py-4 align-top"><div className="flex gap-2 md:justify-end"><button type="button" disabled aria-label={"Remove one " + part.name} className="grid h-11 w-11 place-items-center rounded border border-hairline-strong bg-raised text-ink-secondary disabled:cursor-not-allowed disabled:opacity-40"><Minus aria-hidden="true" className="h-4 w-4" /></button><button type="button" disabled aria-label={"Add one " + part.name} className="grid h-11 w-11 place-items-center rounded border border-hairline-strong bg-raised text-ink-secondary disabled:cursor-not-allowed disabled:opacity-40"><Plus aria-hidden="true" className="h-4 w-4" /></button></div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        <div className="pw-summary flex flex-wrap gap-x-6 gap-y-2 border-t border-hairline px-4 py-3 text-[13px] text-ink-secondary"><span>{lowStock} of the shown parts at or below reorder level</span><span>Shown stock at cost: <span className="figure text-ink">{formatMoney(stockValue)}</span></span></div>
      </Panel>
      <p className="mt-3 max-w-[75ch] text-[13px] leading-5 text-ink-secondary">Stock updates when parts are attached to a ticket. Owners and managers can adjust stock in the live workspace.</p>
    </div>
  );
}

function InvoicesPage() {
  const collected = PREVIEW_INVOICES.filter((invoice) => invoice.status === "paid").reduce((sum, invoice) => sum + invoice.total, 0);
  const unpaid = PREVIEW_INVOICES.filter((invoice) => invoice.status === "sent" || invoice.status === "draft").length;
  return (
    <div className="pw-page">
      <SampleNotice />
      <PageHeader title="Invoices" description="Review repair charges and record payments." actions={<PrimaryLink href={previewHref("/tickets")}>Open tickets</PrimaryLink>} />
      <Panel className="mt-4 overflow-hidden">
        <PanelHeader title="Invoice ledger" detail={PREVIEW_INVOICES.length + " sample invoices shown · newest first"} />
        <div className="pw-summary flex flex-wrap gap-x-6 gap-y-2 border-y border-hairline px-4 py-3 text-[13px] text-ink-secondary"><span>{unpaid} unpaid (including drafts)</span><span>Paid total in this list: <span className="figure text-ink">{formatMoney(collected)}</span></span></div>
        <div className="pw-table-wrap overflow-x-auto">
          <table className="pw-table pw-table--stack w-full border-collapse text-left">
            <caption className="sr-only">Sample invoices. Payment controls are disabled.</caption>
            <thead><tr className="text-[13px] text-ink-secondary"><th scope="col" className="px-4 py-3 font-medium">Invoice</th><th scope="col" className="px-4 py-3 font-medium">Repair</th><th scope="col" className="px-4 py-3 font-medium">Customer</th><th scope="col" className="px-4 py-3 font-medium">Status</th><th scope="col" className="px-4 py-3 text-right font-medium">Total</th><th scope="col" className="px-4 py-3 text-right font-medium">Payment</th></tr></thead>
            <tbody>{PREVIEW_INVOICES.map((invoice) => (
              <tr key={invoice.number} className="border-t border-hairline transition-colors hover:bg-raised/60">
                <td data-label="Invoice" className="pw-table-primary px-4 py-4 align-top"><span className="mono-id block text-[14px] font-medium text-ink">{invoice.number}</span><span className="mt-1 block text-[13px] text-ink-secondary">Issued {formatDate(invoice.issued)}</span></td>
                <td data-label="Repair" className="px-4 py-4 align-top"><Link href={previewHref("/tickets/" + invoice.ticket.id)} className="mono-id inline-flex min-h-11 items-start text-[13px] text-ink underline decoration-hairline-strong underline-offset-4 hover:text-accent-bright">{invoice.ticket.ticket_number}</Link><span className="mt-1 block text-[13px] text-ink-secondary">{invoice.ticket.device.brand} {invoice.ticket.device.model}</span></td>
                <td data-label="Customer" className="px-4 py-4 align-top text-[14px] font-medium text-ink">{invoice.ticket.customer.full_name}</td><td data-label="Status" className="px-4 py-4 align-top"><InvoicePill status={invoice.status} /></td><td data-label="Total" className="figure px-4 py-4 text-right align-top text-[14px] font-medium text-ink">{formatMoney(invoice.total)}</td>
                <td data-label="Payment" className="pw-table-actions px-4 py-4 align-top"><div className="flex md:justify-end">{invoice.status === "paid" ? <span className="text-[13px] text-ink-secondary">Paid</span> : <ReadOnlyButton>Mark paid</ReadOnlyButton>}</div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Panel>
      <p className="mt-3 max-w-[75ch] text-[13px] leading-5 text-ink-secondary">Open the linked ticket to review its sample charges. Payments are disabled in this preview.</p>
    </div>
  );
}

function TeamPage() {
  const openJobs = PREVIEW_TEAM.reduce((total, member) => total + member.open, 0);
  return (
    <div className="pw-page">
      <SampleNotice />
      <PageHeader title="Team" description="Staff accounts, assigned repairs, and access levels." actions={<PrimaryLink href="#add-staff">Add staff</PrimaryLink>} />
      <div className="pw-detail-layout mt-4 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel className="min-w-0 overflow-hidden">
          <PanelHeader title="Staff" detail={PREVIEW_TEAM.length + " sample accounts · " + openJobs + " open jobs across the sample team"} />
          <div className="pw-table-wrap overflow-x-auto">
            <table className="pw-table pw-table--stack w-full border-collapse text-left">
              <caption className="sr-only">Sample staff with roles and workload. Access changes are disabled.</caption>
              <thead><tr className="text-[13px] text-ink-secondary"><th scope="col" className="px-4 py-3 font-medium">Team member</th><th scope="col" className="px-4 py-3 font-medium">Role</th><th scope="col" className="px-4 py-3 font-medium">Repairs</th><th scope="col" className="px-4 py-3 text-right font-medium">Manage access</th></tr></thead>
              <tbody>{PREVIEW_TEAM.map((member) => (
                <tr key={member.id} className="border-t border-hairline">
                  <td data-label="Team member" className="pw-table-primary px-4 py-4 align-top"><div className="flex min-w-0 items-start gap-3"><span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-raised text-[14px] font-semibold text-ink">{initials(member.name)}</span><span className="min-w-0"><span className="block break-words text-[14px] font-semibold text-ink">{member.name}</span><span className="mt-1 block break-all text-[13px] text-ink-secondary">{member.email}</span></span></div></td>
                  <td data-label="Role" className="px-4 py-4 align-top text-[14px] text-ink-secondary">{member.role === "superadmin" ? "Owner" : member.role === "admin" ? "Manager" : "Technician"}</td>
                  <td data-label="Repairs" className="px-4 py-4 align-top text-[13px] leading-6 text-ink-secondary"><span className="block whitespace-nowrap"><span className="tabular-nums text-ink">{member.open}</span> open</span><span className="block whitespace-nowrap"><span className="tabular-nums text-ink">{member.active}</span> in repair</span></td>
                  <td data-label="Manage access" className="pw-table-actions px-4 py-4 align-top"><div className="flex flex-wrap items-center gap-2 md:flex-nowrap md:justify-end"><label className="sr-only" htmlFor={"sample-role-" + member.id}>Role for {member.name}</label><SelectControl id={"sample-role-" + member.id} value={member.role} disabled wrapperClassName="min-w-[140px] flex-1 md:w-36 md:flex-none"><option value="superadmin">Owner</option><option value="admin">Manager</option><option value="user">Technician</option></SelectControl><ReadOnlyButton secondary>Save</ReadOnlyButton></div></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </Panel>
        <div className="grid min-w-0 content-start gap-5">
          <Panel className="p-5"><h2 id="add-staff" className="scroll-mt-24 text-[16px] font-semibold text-ink">Add staff</h2><p className="mt-2 text-[13px] leading-5 text-ink-secondary">Account creation is disabled in this read-only preview.</p><div className="mt-5 space-y-4"><div className="pw-form-section space-y-4"><ReadOnlyField label="Name" value="" /><ReadOnlyField label="Email" value="" /><ReadOnlyField label="Temporary password" value="" /><SelectField id="sample-new-staff-role" label="Role" value="user" disabled><option value="user">Technician</option><option value="admin">Manager</option><option value="superadmin">Owner</option></SelectField></div><div className="pw-form-actions border-t border-hairline pt-4"><ReadOnlyButton>Create staff account</ReadOnlyButton></div></div></Panel>
          <Panel><PanelHeader title="Access levels" detail="What each role can manage." /><dl className="pw-record-list divide-y divide-hairline px-5 pb-2 text-[13px] leading-5"><div className="pb-4"><dt className="font-semibold text-ink">Owner</dt><dd className="mt-1 text-ink-secondary">Full access, including staff accounts and owner roles.</dd></div><div className="py-4"><dt className="font-semibold text-ink">Manager</dt><dd className="mt-1 text-ink-secondary">Tickets, customers, inventory, invoices, and staff roles.</dd></div><div className="py-4"><dt className="font-semibold text-ink">Technician</dt><dd className="mt-1 text-ink-secondary">Day-to-day tickets and customer work.</dd></div></dl></Panel>
        </div>
      </div>
    </div>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return <FormField id={"sample-" + label.toLowerCase().replace(/[^a-z0-9]+/g, "-")} label={label} value={value} readOnly />;
}

function NewTicketPage() {
  return (
    <div className="pw-page">
      <SampleNotice />
      <PageHeader title="New intake" description="Record the customer, device, and reported fault." actions={<SecondaryLink href={previewHref("/tickets")}>Back to tickets</SecondaryLink>} />
      <div className="pw-detail-layout mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <Panel className="min-w-0 space-y-7 p-5 sm:p-7">
          <section className="pw-form-section space-y-4" aria-labelledby="sample-intake-customer"><h2 id="sample-intake-customer" className="text-[16px] font-semibold text-ink">Customer</h2><ReadOnlyField label="Customer" value="Maya Ferreira · maya@example.com" /></section>
          <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="sample-intake-device"><h2 id="sample-intake-device" className="text-[16px] font-semibold text-ink">Device</h2><ReadOnlyField label="Device type" value="Phone" /><div className="grid gap-4 sm:grid-cols-2"><ReadOnlyField label="Brand" value="Apple" /><ReadOnlyField label="Model" value="iPhone 15 Pro" /></div></section>
          <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="sample-intake-repair"><h2 id="sample-intake-repair" className="text-[16px] font-semibold text-ink">Repair</h2><TextAreaField id="sample-intake-issue" label="What is wrong?" value="Screen cracked after a drop; touch still registers." readOnly /><div className="grid gap-4 sm:grid-cols-2"><ReadOnlyField label="Priority" value="High" /><ReadOnlyField label="Assign to" value="Deniz Kaya" /></div></section>
          <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="sample-intake-estimate"><div><h2 id="sample-intake-estimate" className="text-[16px] font-semibold text-ink">Estimate and date</h2><p className="mt-1 text-[13px] leading-5 text-ink-secondary">Optional at intake.</p></div><div className="grid gap-4 sm:grid-cols-2"><FormField id="sample-intake-estimate-value" label="Estimate" placeholder="0.00" hint="USD" value="" readOnly /><FormField id="sample-intake-labour" label="Labour" placeholder="0.00" hint="USD" value="" readOnly /></div><FormField id="sample-intake-date" label="Target date" type="date" hint="Optional" value="" readOnly /></section>
          <div className="pw-form-actions -mx-2 flex flex-col gap-3 rounded-xl border border-hairline-strong bg-panel p-4 sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-between"><p className="text-[13px] leading-5 text-ink-secondary">Read-only sample. No ticket will be created.</p><ReadOnlyButton>Create ticket</ReadOnlyButton></div>
        </Panel>
        <aside className="min-w-0" aria-label="Intake guidance"><Panel><PanelHeader title="Intake checklist" detail="Before the device leaves the counter." /><ol className="mx-5 mb-6 list-decimal space-y-3 pl-5 text-[14px] leading-6 text-ink-secondary sm:mx-6"><li>Confirm the customer’s phone and email.</li><li>Record the exact fault and any existing damage.</li><li>Photograph any existing damage.</li><li>Give the customer the tracking code from the ticket page.</li></ol><div className="space-y-5 border-t border-hairline px-5 py-5 sm:px-6"><section><h3 className="text-[14px] font-semibold text-ink">Customer tracking</h3><p className="mt-2 text-[13px] leading-6 text-ink-secondary">Customers enter their ticket code at <Link href="/track" className="text-ink underline underline-offset-4 hover:text-accent-bright">/track</Link>. No account is needed.</p></section><section><h3 className="text-[14px] font-semibold text-ink">Billing</h3><p className="mt-2 text-[13px] leading-6 text-ink-secondary">Invoices total labour and parts, plus 12% tax.</p></section></div></Panel></aside>
      </div>
    </div>
  );
}

function NewCustomerPage() {
  return (
    <div className="pw-page">
      <SampleNotice />
      <PageHeader title="New customer" description="Add contact details. Devices and tickets follow on the profile." actions={<SecondaryLink href={previewHref("/customers")}>Back to customers</SecondaryLink>} />
      <div className="pw-detail-layout mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <Panel className="min-w-0 space-y-7 p-5 sm:p-7">
          <section className="pw-form-section space-y-4" aria-labelledby="sample-customer-contact"><div><h2 id="sample-customer-contact" className="text-[16px] font-semibold text-ink">Contact details</h2><p className="mt-1 text-[13px] leading-5 text-ink-secondary">Full name and phone are required.</p></div><ReadOnlyField label="Full name" value="Maya Ferreira" /><div className="grid gap-4 sm:grid-cols-2"><ReadOnlyField label="Phone" value="+1 415 555 0142" /><ReadOnlyField label="Email" value="maya@example.com" /></div></section>
          <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="sample-customer-additional"><h2 id="sample-customer-additional" className="text-[16px] font-semibold text-ink">Additional details</h2><ReadOnlyField label="Company" value="Independent" /><TextAreaField id="sample-customer-notes" label="Notes" value="Prefers text updates. Usually available after 4pm." readOnly /></section>
          <div className="pw-form-actions -mx-2 flex flex-col gap-3 rounded-xl border border-hairline-strong bg-panel p-4 sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-between"><p className="text-[13px] leading-5 text-ink-secondary">Read-only sample. No customer will be created.</p><ReadOnlyButton>Create customer</ReadOnlyButton></div>
        </Panel>
        <aside className="min-w-0" aria-label="Customer profile information"><Panel><PanelHeader title="Customer profile" detail="Contact details, devices, and repair history in one place." /><div className="space-y-5 px-5 pb-5 sm:px-6 sm:pb-6"><section><h3 className="text-[14px] font-semibold text-ink">After saving</h3><p className="mt-2 text-[13px] leading-6 text-ink-secondary">Add the customer’s device, then open a ticket.</p></section><section className="border-t border-hairline pt-5"><h3 className="text-[14px] font-semibold text-ink">Public tracking</h3><p className="mt-2 text-[13px] leading-6 text-ink-secondary">Each ticket gets a tracking code that works at /track without an account.</p></section></div></Panel></aside>
      </div>
    </div>
  );
}

function TicketDetailPage({ ticket }: { ticket: TicketRow }) {
  const invoice = PREVIEW_INVOICES.find((row) => row.ticket.id === ticket.id);
  const stages = TICKET_STATUSES.filter((status) => status !== "cancelled");
  const stageIndex = stages.findIndex((status) => status === ticket.status);
  return (
    <div className="pw-page">
      <SampleNotice />
      <div className="pw-toolbar mb-4 flex flex-wrap items-center justify-between gap-3"><SecondaryLink href={previewHref("/tickets")}>All tickets</SecondaryLink><PrimaryLink href={previewHref("/tickets/new")}>New ticket</PrimaryLink></div>
      <PageHeader title={ticket.ticket_number} description={ticket.device.brand + " " + ticket.device.model} actions={<><StatusPill status={ticket.status} /><PriorityPill priority={ticket.priority} /></>} />
      <dl className="pw-summary mt-3 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5 text-[13px] sm:grid-cols-3 xl:grid-cols-5"><div><dt className="text-ink-secondary">Technician</dt><dd className="mt-1 break-words font-medium text-ink">{ticket.assignee?.full_name || "Unassigned"}</dd></div><div><dt className="text-ink-secondary">Target date</dt><dd className="mt-1 font-medium text-ink">{formatDate(ticket.due_at)}</dd></div><div><dt className="text-ink-secondary">Estimate</dt><dd className="figure mt-1 text-ink">{formatMoney(ticket.estimate_cents)}</dd></div><div><dt className="text-ink-secondary">Opened</dt><dd className="mt-1 text-ink"><RelativeTime value={ticket.created_at} /></dd></div><div><dt className="text-ink-secondary">Tracking code</dt><dd className="mono-id mt-1 break-all text-ink">{ticket.public_code}</dd></div></dl>
      <ol className="pw-repair-stages mt-5 flex flex-wrap gap-1.5" aria-label="Repair stage">{stages.map((status, index) => <li key={status} className={"flex min-h-9 items-center gap-2 rounded-md px-3 text-[13px] " + (index === stageIndex ? "bg-overlay font-semibold text-ink" : "text-ink-secondary")}><span aria-hidden="true" className={"h-1.5 w-1.5 rounded-full " + (index === stageIndex ? "bg-accent" : index < stageIndex ? "bg-ink-secondary" : "bg-hairline-strong")} /><span aria-current={index === stageIndex ? "step" : undefined}>{TICKET_STATUS_META[status].label}</span></li>)}</ol>
      <div className="pw-detail-layout mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel className="min-w-0 xl:col-start-2 xl:row-start-1"><PanelHeader title="Update status" detail="Status changes are disabled in this sample." /><div className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6"><SelectField id="sample-detail-status" label="Move status" value={ticket.status} disabled>{TICKET_STATUSES.map((status) => <option key={status} value={status}>{TICKET_STATUS_META[status].label}</option>)}</SelectField><TextAreaField id="sample-detail-note" label="Status note" hint="Optional" placeholder="What changed?" value="" readOnly /><ReadOnlyButton>Update status</ReadOnlyButton></div></Panel>
        <div className="min-w-0 space-y-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          <Panel><PanelHeader title="Repair brief" /><dl className="grid gap-x-6 gap-y-5 px-5 pb-5 sm:grid-cols-2 sm:px-6 sm:pb-6"><div className="min-w-0"><dt className="text-[13px] text-ink-secondary">Customer</dt><dd className="mt-1 text-[14px] leading-6"><Link href={previewHref("/customers/" + ticket.customer.id)} className="break-words font-medium text-ink underline underline-offset-4 hover:text-accent-bright">{ticket.customer.full_name}</Link><span className="mt-1 block text-[13px] text-ink-secondary">{ticket.customer.phone}</span>{ticket.customer.email ? <span className="block break-all text-[13px] text-ink-secondary">{ticket.customer.email}</span> : null}</dd></div><div><dt className="text-[13px] text-ink-secondary">Device</dt><dd className="mt-1 break-words text-[14px] font-medium leading-6 text-ink">{ticket.device.brand} {ticket.device.model}<span className="mt-1 block text-[13px] font-normal text-ink-secondary">{DEVICE_CATEGORY_LABELS[ticket.device.category]}</span></dd></div></dl><div className="space-y-5 border-t border-hairline px-5 py-5 sm:px-6"><section><h3 className="text-[13px] font-semibold text-ink-secondary">Reported issue</h3><p className="mt-2 max-w-[72ch] whitespace-pre-wrap break-words text-[14px] leading-6 text-ink">{ticket.issue}</p></section><section><h3 className="text-[13px] font-semibold text-ink-secondary">Diagnosis</h3><p className="mt-2 max-w-[72ch] whitespace-pre-wrap break-words text-[14px] leading-6 text-ink">{ticket.diagnosis || "No diagnosis recorded yet."}</p></section></div></Panel>
          <Panel><PanelHeader title="Timeline" detail="Dates from the sample ticket record." /><ol className="pw-record-list divide-y divide-hairline">{[{ label: "Last updated", date: ticket.updated_at }, { label: "Ticket opened", date: ticket.created_at }].map((event) => <li key={event.label} className="flex flex-wrap items-baseline justify-between gap-3 px-5 py-4"><span className="text-[14px] text-ink">{event.label}</span><RelativeTime value={event.date} className="text-[13px] text-ink-secondary" /></li>)}</ol></Panel>
          <Panel><PanelHeader title="Parts" detail="Part items are not included in this sample." /><div className="pw-form-actions border-t border-hairline px-5 py-4"><ReadOnlyButton>Add part</ReadOnlyButton></div></Panel>
        </div>
        <aside className="min-w-0 space-y-6 xl:col-start-2 xl:row-start-2">
          <Panel><PanelHeader title="Invoice" detail={invoice ? invoice.number : "No sample invoice"} action={invoice ? <InvoicePill status={invoice.status} /> : undefined} /><div className="space-y-4 px-5 pb-5">{invoice ? <p className="flex justify-between gap-4 text-[14px] text-ink"><span>Total</span><span className="figure">{formatMoney(invoice.total)}</span></p> : <p className="text-[13px] leading-5 text-ink-secondary">No invoice record is supplied for this sample ticket.</p>}<ReadOnlyButton>{invoice ? "Update invoice" : "Generate invoice"}</ReadOnlyButton></div></Panel>
          <Panel><PanelHeader title="Repair details" detail="Assignment, pricing, and diagnosis." /><div className="pw-form-section space-y-4 px-5 pb-5"><ReadOnlyField label="Assigned technician" value={ticket.assignee?.full_name || "Unassigned"} /><ReadOnlyField label="Priority" value={PRIORITY_META[ticket.priority].label} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1"><ReadOnlyField label="Estimate" value={formatMoney(ticket.estimate_cents)} /><ReadOnlyField label="Labour" value={formatMoney(ticket.labour_cents)} /></div><div className="pw-form-actions border-t border-hairline pt-4"><ReadOnlyButton>Save details</ReadOnlyButton></div></div></Panel>
        </aside>
      </div>
    </div>
  );
}

function CustomerDetailPage({ ticket, tickets }: { ticket: TicketRow; tickets: TicketRow[] }) {
  const customerTickets = tickets.filter((row) => row.customer.id === ticket.customer.id);
  const devices = Array.from(new Map(customerTickets.map((row) => [row.device.id, row.device])).values());
  return (
    <div className="pw-page">
      <SampleNotice />
      <div className="pw-toolbar mb-4 flex flex-wrap items-center justify-between gap-3"><SecondaryLink href={previewHref("/customers")}>All customers</SecondaryLink><PrimaryLink href={previewHref("/tickets/new")}>New ticket</PrimaryLink></div>
      <PageHeader title={ticket.customer.full_name} description="Individual customer" />
      <div className="flex min-w-0 flex-wrap gap-x-5 gap-y-1 text-[14px] leading-6 text-ink-secondary"><p>{ticket.customer.phone}</p>{ticket.customer.email ? <p className="min-w-0 break-all">{ticket.customer.email}</p> : null}</div>
      <dl className="pw-summary mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5 text-[13px] sm:grid-cols-3"><div><dt className="text-ink-secondary">Devices</dt><dd className="mt-1 font-medium tabular-nums text-ink">{devices.length}</dd></div><div><dt className="text-ink-secondary">Tickets</dt><dd className="mt-1 font-medium tabular-nums text-ink">{customerTickets.length}</dd></div><div><dt className="text-ink-secondary">Open repairs</dt><dd className="mt-1 font-medium tabular-nums text-ink">{customerTickets.filter((row) => isOpenStatus(row.status)).length}</dd></div></dl>
      <div className="pw-detail-layout mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <Panel><PanelHeader title="Repair history" detail="Every sample ticket for this customer." /><ul className="pw-record-list divide-y divide-hairline pb-2">{customerTickets.map((row) => <li key={row.id}><Link href={previewHref("/tickets/" + row.id)} className="grid min-h-20 grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-overlay/40 sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-start"><span className="mono-id text-[13px] leading-6 text-ink">{row.ticket_number}</span><span className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1"><span className="block break-words text-[14px] font-medium leading-6 text-ink">{row.device.brand} {row.device.model}</span><span className="mt-1 block break-words text-[13px] leading-5 text-ink-secondary">{row.issue}</span></span><span className="col-start-2 row-start-1 flex flex-col items-end gap-2 sm:col-start-3"><StatusPill status={row.status} /><RelativeTime value={row.created_at} className="text-[13px] text-ink-secondary" /></span></Link></li>)}</ul></Panel>
          <Panel><PanelHeader title="Devices" detail="Devices attached to the sample repair records." /><ul className="pw-record-list divide-y divide-hairline">{devices.map((device) => <li key={device.id} className="px-5 py-4"><p className="break-words text-[14px] font-medium leading-6 text-ink">{device.brand} {device.model}</p><p className="mt-1 text-[13px] leading-5 text-ink-secondary">{DEVICE_CATEGORY_LABELS[device.category]}</p></li>)}</ul><div className="pw-form-actions flex flex-wrap items-center justify-between gap-3 border-t border-hairline px-5 py-4"><p className="text-[13px] text-ink-secondary">Device changes are disabled.</p><ReadOnlyButton>Add device</ReadOnlyButton></div></Panel>
        </div>
        <aside className="min-w-0"><Panel><PanelHeader title="Contact" /><dl className="pw-record-list space-y-4 px-5 pb-5"><div><dt className="text-[13px] text-ink-secondary">Phone</dt><dd className="mt-1 text-[14px] text-ink">{ticket.customer.phone}</dd></div><div><dt className="text-[13px] text-ink-secondary">Email</dt><dd className="mt-1 break-all text-[14px] text-ink">{ticket.customer.email || "Not provided"}</dd></div></dl></Panel></aside>
      </div>
    </div>
  );
}

const SUPPORTED_STATIC = new Set(["tickets", "customers", "inventory", "invoices", "team", "tickets/new", "customers/new"]);

export function isSupportedPreviewSection(section: string) {
  return SUPPORTED_STATIC.has(section) || PREVIEW_QUEUE.some((ticket) => section === `tickets/${ticket.id}`) || CUSTOMER_TICKETS.some((ticket) => section === `customers/${ticket.customer.id}`);
}

export function DesignPreviewContent({ section }: { section: string }) {
  if (section === "tickets") return <TicketList />;
  if (section === "customers") return <CustomerList />;
  if (section === "inventory") return <InventoryPage />;
  if (section === "invoices") return <InvoicesPage />;
  if (section === "team") return <TeamPage />;
  if (section === "tickets/new") return <NewTicketPage />;
  if (section === "customers/new") return <NewCustomerPage />;

  const ticketMatch = section.match(/^tickets\/(preview-ticket-\d+)$/);
  if (ticketMatch) {
    const ticket = PREVIEW_QUEUE.find((row) => row.id === ticketMatch[1]);
    return ticket ? <TicketDetailPage ticket={ticket} /> : <div className="pw-page"><SampleNotice /><EmptyState title="Sample ticket unavailable" body="Choose a ticket from the sample repair list." action={<SecondaryLink href={previewHref("/tickets")}>All tickets</SecondaryLink>} /></div>;
  }

  const customerMatch = section.match(/^customers\/(preview-customer-\d+)$/);
  if (customerMatch) {
    const ticket = CUSTOMER_TICKETS.find((row) => row.customer.id === customerMatch[1]);
    return ticket ? <CustomerDetailPage ticket={ticket} tickets={PREVIEW_QUEUE} /> : <div className="pw-page"><SampleNotice /><EmptyState title="Sample customer unavailable" body="Choose a customer from the sample directory." action={<SecondaryLink href={previewHref("/customers")}>All customers</SecondaryLink>} /></div>;
  }

  return <div className="pw-page"><SampleNotice /><EmptyState title="Sample page unavailable" body="Choose another section from the preview navigation." action={<SecondaryLink href={previewHref("/tickets")}>Open tickets</SecondaryLink>} /></div>;
}
