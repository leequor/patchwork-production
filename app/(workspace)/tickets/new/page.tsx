import type { Metadata } from "next";
import Link from "next/link";

import { Feedback, PageHeader, Panel, PanelHeader, SecondaryLink } from "@/components/workspace/ui";
import { TicketIntakeForm } from "@/components/workspace/ticket-intake-form";
import { getCustomerOptions, getStaffProfiles } from "@/lib/repair/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "New ticket" };
type SearchParams = Promise<{ error?: string; mode?: string }>;

export default async function NewTicketPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const [customers, staff] = await Promise.all([getCustomerOptions(), getStaffProfiles()]);

  return (
    <div className="pw-page">
      <PageHeader
        title="New intake"
        description="Record the customer, device, and reported fault."
        actions={<SecondaryLink href="/tickets">Back to tickets</SecondaryLink>}
      />
      <Feedback error={params.error} />
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <Panel className="min-w-0 p-5 sm:p-7">
          <TicketIntakeForm
            customers={customers}
            staff={staff}
            initialMode={params.mode === "new" ? "new" : "existing"}
          />
        </Panel>
        <aside className="min-w-0" aria-label="Intake guidance">
          <Panel>
            <PanelHeader title="Intake checklist" detail="Before the device leaves the counter." />
            <ol className="mx-5 mb-6 list-decimal space-y-3 pl-5 text-[14px] leading-6 text-ink-secondary sm:mx-6">
              <li>Confirm the customer’s phone and email.</li>
              <li>Record the exact fault and any existing damage.</li>
              <li>Photograph any existing damage.</li>
              <li>Give the customer the tracking code from the ticket page.</li>
            </ol>
            <div className="space-y-5 border-t border-hairline px-5 py-5 sm:px-6">
              <section aria-labelledby="intake-tracking-heading">
                <h3 id="intake-tracking-heading" className="text-[14px] font-semibold text-ink">Customer tracking</h3>
                <p className="mt-2 text-[13px] leading-6 text-ink-secondary">
                  Customers enter the ticket code at{" "}
                  <Link href="/track" className="text-ink underline underline-offset-4 hover:text-accent-bright">/track</Link>.
                  No email, phone number, or account is needed.
                </p>
                <p className="mt-2 text-[13px] leading-6 text-ink-secondary">They see the status, device, issue, and customer-visible notes.</p>
              </section>
              <section aria-labelledby="intake-billing-heading">
                <h3 id="intake-billing-heading" className="text-[14px] font-semibold text-ink">Billing</h3>
                <p className="mt-2 text-[13px] leading-6 text-ink-secondary">Invoices total labour and parts, plus 12% tax. Edit labour and the estimate from the ticket after diagnosis.</p>
              </section>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
