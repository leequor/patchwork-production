import Link from "next/link";
import { notFound } from "next/navigation";

import { addDeviceAction } from "@/app/actions/repair";
import { FormField } from "@/components/ui/form-field";
import { RelativeTime } from "@/components/ui/relative-time";
import { SubmitButton } from "@/components/ui/submit-button";
import { SelectField } from "@/components/workspace/form-controls";
import {
  EmptyState,
  Feedback,
  PageHeader,
  Panel,
  PanelHeader,
  PrimaryLink,
  SecondaryLink,
  StatusPill,
} from "@/components/workspace/ui";
import { DEVICE_CATEGORY_LABELS, formatDate } from "@/lib/repair/format";
import { getCustomerDetail } from "@/lib/repair/queries";
import { DEVICE_CATEGORIES } from "@/lib/repair/types";

export const dynamic = "force-dynamic";
const OPEN = ["intake", "diagnosing", "waiting_parts", "in_repair"];

export default async function CustomerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const customer = await getCustomerDetail(id);
  if (!customer) notFound();

  const openCount = customer.tickets.filter((ticket) => OPEN.includes(ticket.status)).length;

  return (
    <div className="pw-page">
      <div className="pw-toolbar mb-4 flex flex-wrap items-center justify-between gap-3">
        <SecondaryLink href="/customers">All customers</SecondaryLink>
        <PrimaryLink href="/tickets/new">New ticket</PrimaryLink>
      </div>
      <Feedback notice={query.notice} error={query.error} />
      <PageHeader title={customer.full_name} description={customer.company || "Individual customer"} />
      <div className="flex min-w-0 flex-wrap gap-x-5 gap-y-1 text-[14px] leading-6 text-ink-secondary">
        <p className="break-words">{customer.phone}</p>
        {customer.email ? <p className="min-w-0 break-all">{customer.email}</p> : null}
      </div>
      <dl className="pw-summary mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-hairline py-5 text-[13px] sm:grid-cols-4">
        <div>
          <dt className="text-ink-secondary">Customer since</dt>
          <dd className="mt-1 font-medium text-ink">{formatDate(customer.created_at)}</dd>
        </div>
        <div>
          <dt className="text-ink-secondary">Devices</dt>
          <dd className="mt-1 font-medium tabular-nums text-ink">{customer.devices.length}</dd>
        </div>
        <div>
          <dt className="text-ink-secondary">Tickets</dt>
          <dd className="mt-1 font-medium tabular-nums text-ink">{customer.tickets.length}</dd>
        </div>
        <div>
          <dt className="text-ink-secondary">Open repairs</dt>
          <dd className="mt-1 font-medium tabular-nums text-ink">{openCount}</dd>
        </div>
      </dl>

      <div className="pw-detail-layout mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-6">
          <Panel>
            <PanelHeader title="Repair history" detail="Every ticket for this customer." />
            {customer.tickets.length === 0 ? (
              <div className="px-5 pb-5">
                <EmptyState
                  title="No repairs yet"
                  body="Add a device below, then open the first ticket."
                  action={<PrimaryLink href="/tickets/new">New ticket</PrimaryLink>}
                />
              </div>
            ) : (
              <ul className="pw-record-list divide-y divide-hairline pb-2">
                {customer.tickets.map((ticket) => (
                  <li key={ticket.id}>
                    <Link
                      href={`/tickets/${ticket.id}`}
                      className="grid min-h-20 grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-2 px-5 py-4 transition-colors hover:bg-overlay/40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-bright sm:grid-cols-[6rem_minmax(0,1fr)_auto] sm:items-start"
                    >
                      <span className="figure text-[13px] leading-6 text-ink">{ticket.ticket_number}</span>
                      <span className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                        <span className="block break-words text-[14px] font-medium leading-6 text-ink">{ticket.device.brand} {ticket.device.model}</span>
                        <span className="mt-1 block break-words text-[13px] leading-5 text-ink-secondary">{ticket.issue}</span>
                      </span>
                      <span className="col-start-2 row-start-1 flex flex-col items-end gap-2 sm:col-start-3">
                        <StatusPill status={ticket.status} />
                        <RelativeTime value={ticket.created_at} className="text-[13px] text-ink-secondary" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel>
            <PanelHeader title="Devices" detail="Add a device before opening its ticket." />
            {customer.devices.length === 0 ? (
              <p className="px-5 pb-5 text-[14px] leading-6 text-ink-secondary">No devices attached. Add the first device below.</p>
            ) : (
              <ul className="pw-record-list divide-y divide-hairline">
                {customer.devices.map((device) => (
                  <li key={device.id} className="grid gap-2 px-5 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-5">
                    <div className="min-w-0">
                      <p className="break-words text-[14px] font-medium leading-6 text-ink">{device.brand} {device.model}</p>
                      <p className="mt-1 text-[13px] leading-5 text-ink-secondary">{DEVICE_CATEGORY_LABELS[device.category] ?? device.category}</p>
                      <p className="mt-1 break-words text-[13px] leading-5 text-ink-secondary">
                        <span className={device.serial ? "figure" : undefined}>{device.serial || "No serial"}</span>{device.color ? ` · ${device.color}` : ""}
                      </p>
                    </div>
                    <p className="text-[13px] leading-6 text-ink-secondary">Added {formatDate(device.created_at)}</p>
                  </li>
                ))}
              </ul>
            )}
            <form action={addDeviceAction} className="pw-form-section space-y-4 border-t border-hairline px-5 py-5 sm:p-6">
              <input type="hidden" name="customer_id" value={customer.id} />
              <div>
                <h3 className="text-[15px] font-semibold text-ink">Add device</h3>
                <p className="mt-1 text-[13px] leading-5 text-ink-secondary">Brand and model are required.</p>
              </div>
              <SelectField id="category" name="category" label="Device type" defaultValue="phone">
                {DEVICE_CATEGORIES.map((category) => (
                  <option key={category} value={category}>{DEVICE_CATEGORY_LABELS[category]}</option>
                ))}
              </SelectField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="brand" name="brand" label="Brand" placeholder="Apple" hint="Required" required />
                <FormField id="model" name="model" label="Model" placeholder="iPhone 15 Pro" hint="Required" required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField id="serial" name="serial" label="Serial / IMEI" hint="Optional" />
                <FormField id="color" name="color" label="Color" hint="Optional" />
              </div>
              <div className="pw-form-actions flex justify-end pt-2">
                <SubmitButton pendingText="Adding..." className="sm:w-auto">Add device</SubmitButton>
              </div>
            </form>
          </Panel>
        </div>

        <aside className="min-w-0">
          <Panel>
            <PanelHeader title="Contact" />
            <dl className="space-y-5 px-5 pb-5 text-[14px] leading-6 sm:px-6 sm:pb-6">
              <div>
                <dt className="text-[13px] text-ink-secondary">Phone</dt>
                <dd className="mt-1 break-words text-ink">{customer.phone}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-ink-secondary">Email</dt>
                <dd className="mt-1 break-all text-ink">{customer.email || "Not provided"}</dd>
              </div>
              <div>
                <dt className="text-[13px] text-ink-secondary">Company</dt>
                <dd className="mt-1 break-words text-ink">{customer.company || "Not provided"}</dd>
              </div>
              <div className="border-t border-hairline pt-5">
                <dt className="text-[13px] font-medium text-ink-secondary">Notes</dt>
                <dd className="mt-2 whitespace-pre-wrap break-words text-ink">{customer.notes || "No notes."}</dd>
              </div>
            </dl>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
