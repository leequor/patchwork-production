import type { Metadata } from "next";

import { createCustomerAction } from "@/app/actions/repair";
import { FormField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { TextAreaField } from "@/components/workspace/form-controls";
import { Feedback, PageHeader, Panel, PanelHeader, SecondaryLink } from "@/components/workspace/ui";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "New customer" };

export default async function NewCustomerPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="pw-page">
      <PageHeader
        title="New customer"
        description="Add contact details. Devices and tickets follow on the profile."
        actions={<SecondaryLink href="/customers">Back to customers</SecondaryLink>}
      />
      <Feedback error={params.error} />
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <Panel className="min-w-0 p-5 sm:p-7">
          <form action={createCustomerAction} className="space-y-7">
            <section className="pw-form-section space-y-4" aria-labelledby="customer-contact-heading">
              <div>
                <h2 id="customer-contact-heading" className="text-[16px] font-semibold text-ink">Contact details</h2>
                <p className="mt-1 text-[13px] leading-5 text-ink-secondary">Full name and phone are required.</p>
              </div>
              <FormField id="fullName" name="fullName" label="Full name" autoComplete="name" placeholder="Maya Chen" hint="Required" required />
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="phone" name="phone" type="tel" label="Phone" autoComplete="tel" placeholder="415-555-0142" hint="Required" required />
                <FormField id="email" name="email" type="email" label="Email" autoComplete="email" placeholder="maya@northline.studio" hint="Optional" />
              </div>
            </section>
            <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="customer-additional-heading">
              <div>
                <h2 id="customer-additional-heading" className="text-[16px] font-semibold text-ink">Additional details</h2>
                <p className="mt-1 text-[13px] leading-5 text-ink-secondary">Optional information for the team.</p>
              </div>
              <FormField id="company" name="company" label="Company" autoComplete="organization" hint="Optional" />
              <TextAreaField id="notes" name="notes" label="Notes" hint="Optional" placeholder="Contact preferences or details the team should know." />
            </section>
            <div className="pw-form-actions -mx-2 flex flex-col gap-3 rounded-xl border border-hairline-strong bg-panel p-4 sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] leading-5 text-ink-secondary">You can add a device after saving.</p>
              <SubmitButton pendingText="Creating..." className="sm:w-auto">Create customer</SubmitButton>
            </div>
          </form>
        </Panel>
        <aside className="min-w-0" aria-label="Customer profile information">
          <Panel>
            <PanelHeader title="Customer profile" detail="Contact details, devices, and repair history in one place." />
            <div className="space-y-5 px-5 pb-5 sm:px-6 sm:pb-6">
              <section aria-labelledby="customer-next-heading">
                <h3 id="customer-next-heading" className="text-[14px] font-semibold text-ink">After saving</h3>
                <p className="mt-2 text-[13px] leading-6 text-ink-secondary">Add the customer’s device, then open a ticket. Each repair links to both the customer and the device.</p>
              </section>
              <section className="border-t border-hairline pt-5" aria-labelledby="customer-tracking-heading">
                <h3 id="customer-tracking-heading" className="text-[14px] font-semibold text-ink">Public tracking</h3>
                <p className="mt-2 text-[13px] leading-6 text-ink-secondary">Phone and email are for customer contact. Each ticket gets a tracking code that works at <span className="text-ink">/track</span> without an account.</p>
              </section>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
