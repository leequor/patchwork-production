import type { Metadata } from "next";
import Link from "next/link";

import { markInvoicePaidAction } from "@/app/actions/repair";
import { SubmitButton } from "@/components/ui/submit-button";
import { MotionRow } from "@/components/workspace/motion-row";
import { EmptyState, Feedback, InvoicePill, PageHeader, Panel, PanelHeader, PrimaryLink } from "@/components/workspace/ui";
import { formatDate, formatMoney } from "@/lib/repair/format";
import { getInvoices } from "@/lib/repair/queries";
import { getStaff } from "@/lib/repair/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Invoices" };

export default async function InvoicesPage({ searchParams }: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  const [invoices, staff] = await Promise.all([getInvoices(), getStaff()]);
  const canManage = staff?.role !== "user";
  const paid = invoices.filter((invoice) => invoice.status === "paid");
  const unpaid = invoices.filter((invoice) => invoice.status !== "paid" && invoice.status !== "void");
  const revenue = paid.reduce((total, invoice) => total + invoice.total_cents, 0);

  return (
    <div className="pw-page">
      <PageHeader title="Invoices" description="Review repair charges and record payments." actions={<PrimaryLink href="/tickets">Open tickets</PrimaryLink>} />
      <Feedback notice={params.notice} error={params.error} />
      <Panel className="mt-4 overflow-hidden">
        <PanelHeader title="Invoice ledger" detail={invoices.length + " invoice" + (invoices.length === 1 ? "" : "s") + " shown · newest first"} />
        {invoices.length === 0 ? (
          <div className="p-4">
            <EmptyState title="No invoices yet" body="Open a repair ticket to create an invoice once the total is ready." action={<PrimaryLink href="/tickets">Open tickets</PrimaryLink>} />
          </div>
        ) : (
          <>
            <div className="pw-summary flex flex-wrap gap-x-6 gap-y-2 border-y border-hairline px-4 py-3 text-[13px] text-ink-secondary">
              <span>{unpaid.length} unpaid (including drafts)</span>
              <span>Paid total in this list: <span className="figure text-ink">{formatMoney(revenue)}</span></span>
            </div>
            <div className="pw-table-wrap overflow-x-auto">
              <table className="pw-table pw-table--stack w-full border-collapse text-left">
                <caption className="sr-only">Invoices with their repair ticket, customer, payment status, total, and payment action.</caption>
                <thead><tr className="text-[13px] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-medium">Invoice</th>
                  <th scope="col" className="px-4 py-3 font-medium">Repair</th>
                  <th scope="col" className="px-4 py-3 font-medium">Customer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Total</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Payment</th>
                </tr></thead>
                <tbody>{invoices.map((invoice) => (
                  <MotionRow key={invoice.id} className="border-t border-hairline transition-colors hover:bg-raised/60">
                    <td data-label="Invoice" className="pw-table-primary px-4 py-4 align-top">
                      <span className="mono-id block text-[14px] font-medium text-ink">{invoice.invoice_number}</span>
                      <span className="mt-1 block text-[13px] text-ink-secondary">Issued {formatDate(invoice.issued_at)}</span>
                    </td>
                    <td data-label="Repair" className="px-4 py-4 align-top">
                      <Link href={"/tickets/" + invoice.ticket_id} className="mono-id inline-flex min-h-11 items-start text-[13px] text-ink underline decoration-hairline-strong underline-offset-4 hover:text-accent-bright">{invoice.ticket.ticket_number}</Link>
                      <span className="mt-1 block text-[13px] text-ink-secondary">{invoice.ticket.device.brand} {invoice.ticket.device.model}</span>
                    </td>
                    <td data-label="Customer" className="px-4 py-4 align-top text-[14px] font-medium text-ink">{invoice.ticket.customer.full_name}</td>
                    <td data-label="Status" className="px-4 py-4 align-top"><InvoicePill status={invoice.status} /></td>
                    <td data-label="Total" className="figure px-4 py-4 text-right align-top text-[14px] font-medium text-ink">{formatMoney(invoice.total_cents)}</td>
                    <td data-label="Payment" className="pw-table-actions px-4 py-4 align-top">
                      <div className="flex md:justify-end">
                        {invoice.status === "paid" ? (
                          <span className="text-[13px] text-ink-secondary">Paid {formatDate(invoice.paid_at)}</span>
                        ) : invoice.status === "void" ? (
                          <span className="text-[13px] text-ink-secondary">Void</span>
                        ) : canManage ? (
                          <form action={markInvoicePaidAction}>
                            <input type="hidden" name="invoice_id" value={invoice.id} />
                            <input type="hidden" name="return_to" value="/invoices" />
                            <SubmitButton pendingText="Recording...">Mark paid</SubmitButton>
                          </form>
                        ) : <span className="text-[13px] text-ink-secondary">Manager review</span>}
                      </div>
                    </td>
                  </MotionRow>
                ))}</tbody>
              </table>
            </div>
          </>
        )}
      </Panel>
      <p className="mt-3 max-w-[75ch] text-[13px] leading-5 text-ink-secondary">Open the linked ticket to review its charges. Owners and managers can record payments here.</p>
    </div>
  );
}
