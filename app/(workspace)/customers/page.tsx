import type { Metadata } from "next";
import Link from "next/link";

import { FormField } from "@/components/ui/form-field";
import { MotionRow } from "@/components/workspace/motion-row";
import { EmptyState, Feedback, PageHeader, Panel, PanelHeader, PrimaryLink, SecondaryLink } from "@/components/workspace/ui";
import { getCustomers } from "@/lib/repair/queries";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: {
  searchParams: Promise<{ q?: string; notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  const customers = await getCustomers(params.q);

  return (
    <div className="pw-page">
      <PageHeader
        title="Customers"
        description="Contact details, devices, and repair history in one place."
        actions={<PrimaryLink href="/customers/new">New customer</PrimaryLink>}
      />
      <Feedback notice={params.notice} error={params.error} />
      <Panel className="mt-4 overflow-hidden">
        <PanelHeader title="Customer directory" detail={customers.length + " customer" + (customers.length === 1 ? "" : "s") + (params.q ? " matching your search" : " shown")} />
        <form action="/customers" method="get" className="pw-toolbar flex flex-wrap items-end gap-3 border-y border-hairline p-4">
          <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
            <FormField id="customer-search" name="q" type="search" label="Search customers" defaultValue={params.q} placeholder="Name, email, phone, or company" />
          </div>
          <button type="submit" data-motion="primary" className="primary inline-flex h-11 items-center justify-center rounded px-4 text-[14px] font-semibold">Search</button>
          {params.q ? <SecondaryLink href="/customers">Clear</SecondaryLink> : null}
        </form>
        {customers.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title={params.q ? "No matching customers" : "No customers yet"}
              body={params.q ? "Try a different name, email, phone number, or company." : "Add a customer to keep their contact details and repair history together."}
              action={params.q ? <SecondaryLink href="/customers">Clear search</SecondaryLink> : <PrimaryLink href="/customers/new">New customer</PrimaryLink>}
            />
          </div>
        ) : (
          <div className="pw-table-wrap overflow-x-auto">
            <table className="pw-table pw-table--stack w-full border-collapse text-left">
              <caption className="sr-only">Customer directory with contact details, devices, and ticket counts.</caption>
              <thead>
                <tr className="text-[13px] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-medium md:w-[42%]">Customer</th>
                  <th scope="col" className="px-4 py-3 font-medium">Company</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Devices</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Open tickets</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">All tickets</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <MotionRow key={customer.id} className="group border-t border-hairline transition-colors hover:bg-raised/60">
                    <td data-label="Customer" className="pw-table-primary px-4 py-4 align-top">
                      <Link href={"/customers/" + customer.id} className="flex min-w-0 items-start gap-3 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-bright">
                        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-raised text-[14px] font-semibold text-ink">{initials(customer.full_name)}</span>
                        <span className="min-w-0">
                          <span className="block break-words text-[14px] font-semibold text-ink underline decoration-hairline-strong underline-offset-4 group-hover:text-accent-bright">{customer.full_name}</span>
                          <span className="mt-1 block text-[13px] text-ink-secondary">{customer.phone}</span>
                          {customer.email ? <span className="mt-0.5 block break-all text-[13px] text-ink-secondary">{customer.email}</span> : null}
                        </span>
                      </Link>
                    </td>
                    <td data-label="Company" className="px-4 py-4 align-top text-[14px] text-ink-secondary">{customer.company || "—"}</td>
                    <td data-label="Devices" className="px-4 py-4 text-right align-top text-[14px] tabular-nums text-ink">{customer.device_count}</td>
                    <td data-label="Open tickets" className="px-4 py-4 text-right align-top text-[14px] font-semibold tabular-nums text-ink">{customer.open_count}</td>
                    <td data-label="All tickets" className="px-4 py-4 text-right align-top text-[14px] tabular-nums text-ink-secondary">{customer.ticket_count}</td>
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
