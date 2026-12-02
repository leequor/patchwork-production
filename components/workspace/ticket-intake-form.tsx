"use client";

import Link from "next/link";
import { useState } from "react";

import { createTicketAction } from "@/app/actions/repair";
import { FormField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { SelectField, TextAreaField } from "@/components/workspace/form-controls";
import { DEVICE_CATEGORY_LABELS, PRIORITY_META, TICKET_STATUS_META } from "@/lib/repair/format";
import {
  DEVICE_CATEGORIES,
  TICKET_PRIORITIES,
  type StaffProfile,
} from "@/lib/repair/types";
import { cn } from "@/lib/utils";

type CustomerOption = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string;
  devices: Array<{ id: string; category: string; brand: string; model: string }>;
};

export function TicketIntakeForm({
  customers,
  staff,
  initialMode = "existing",
}: {
  customers: CustomerOption[];
  staff: StaffProfile[];
  initialMode?: "existing" | "new";
}) {
  const [mode, setMode] = useState<"existing" | "new">(initialMode);
  const [customerId, setCustomerId] = useState("");
  const selected = customers.find((customer) => customer.id === customerId);
  const devices = selected?.devices ?? [];
  const [deviceId, setDeviceId] = useState("");

  const switchMode = (next: "existing" | "new") => {
    setMode(next);
    if (next === "new") setDeviceId("");
  };

  return (
    <form action={createTicketAction} className="space-y-7" noValidate>
      <section className="pw-form-section space-y-5" aria-labelledby="intake-customer-heading">
        <div>
          <h2 id="intake-customer-heading" className="text-[16px] font-semibold text-ink">Customer</h2>
          <p className="mt-1 text-[13px] leading-5 text-ink-secondary">Choose a profile or create one with this ticket.</p>
        </div>
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-canvas p-1 sm:inline-grid" role="group" aria-label="Customer type">
          {(["existing", "new"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => switchMode(value)}
              className={cn(
                "min-h-11 rounded-md px-3 text-[13px] font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-bright",
                mode === value ? "bg-overlay text-ink" : "text-ink-secondary hover:bg-raised hover:text-ink",
              )}
              aria-pressed={mode === value}
              data-motion="filter"
            >
              {value === "existing" ? "Existing customer" : "New customer"}
            </button>
          ))}
        </div>
        <input type="hidden" name="customer_mode" value={mode} />

        {mode === "existing" ? (
          <div className="space-y-4">
            <p id="intake-selection-help" className="text-[13px] leading-5 text-ink-secondary">Customer and device are required. Choose the customer first.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                id="customer_id"
                name="customer_id"
                label="Customer"
                value={customerId}
                aria-describedby="intake-selection-help"
                onChange={(event) => {
                  setCustomerId(event.target.value);
                  setDeviceId("");
                }}
                required
              >
                <option value="">Choose a customer</option>
                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.full_name} · {customer.phone}
                  </option>
                ))}
              </SelectField>
              <SelectField
                id="device_id"
                name="device_id"
                label="Device"
                value={deviceId}
                aria-describedby="intake-selection-help"
                onChange={(event) => setDeviceId(event.target.value)}
                required
                disabled={!selected || devices.length === 0}
              >
                <option value="">{!selected ? "Choose a customer first" : devices.length === 0 ? "No devices on file" : "Choose a device"}</option>
                {devices.map((device) => (
                  <option key={device.id} value={device.id}>
                    {device.brand} {device.model}
                  </option>
                ))}
              </SelectField>
            </div>
            {selected ? (
              <p className="break-words text-[13px] leading-5 text-ink-secondary">
                {selected.phone}{selected.email ? " · " : ""}{selected.email}
              </p>
            ) : null}
            {selected && devices.length === 0 ? (
              <p className="text-[13px] leading-5 text-warn" role="status">
                This customer has no device yet.{" "}
                <Link href={`/customers/${selected.id}`} className="font-medium underline underline-offset-4">Add a device</Link>{" "}
                on their profile, then return to this form. New customer creates a separate profile.
              </p>
            ) : null}
            {customers.length === 0 ? (
              <p className="text-[13px] leading-5 text-warn" role="status">
                No customers yet.{" "}
                <Link href="/customers" className="font-medium underline underline-offset-4">Add the first customer</Link>{" "}
                or choose New customer above.
              </p>
            ) : null}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField id="new_customer_name" name="new_customer_name" label="Customer name" autoComplete="name" placeholder="Maya Chen" hint="Required" required />
              <FormField id="new_customer_phone" name="new_customer_phone" label="Phone" type="tel" autoComplete="tel" placeholder="415-555-0142" hint="Required" required />
            </div>
            <FormField id="new_customer_email" name="new_customer_email" label="Email" type="email" autoComplete="email" placeholder="maya@northline.studio" hint="Optional" />
          </div>
        )}
      </section>

      {mode === "new" ? (
        <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="intake-device-heading">
          <div>
            <h2 id="intake-device-heading" className="text-[16px] font-semibold text-ink">Device</h2>
            <p className="mt-1 text-[13px] leading-5 text-ink-secondary">Brand and model are required. Add the serial if available.</p>
          </div>
          <SelectField id="new_device_category" name="new_device_category" label="Device type" defaultValue="phone">
            {DEVICE_CATEGORIES.map((category) => (
              <option key={category} value={category}>{DEVICE_CATEGORY_LABELS[category]}</option>
            ))}
          </SelectField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="new_device_brand" name="new_device_brand" label="Brand" placeholder="Apple" hint="Required" required />
            <FormField id="new_device_model" name="new_device_model" label="Model" placeholder="iPhone 15 Pro" hint="Required" required />
          </div>
          <FormField id="new_device_serial" name="new_device_serial" label="Serial / IMEI" hint="Optional" />
        </section>
      ) : null}

      <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="intake-repair-heading">
        <div>
          <h2 id="intake-repair-heading" className="text-[16px] font-semibold text-ink">Repair</h2>
          <p className="mt-1 text-[13px] leading-5 text-ink-secondary">Record the fault, then set priority and assignment.</p>
        </div>
        <TextAreaField
          id="issue"
          name="issue"
          label="What is wrong?"
          hint="Required"
          aria-describedby="issue-context"
          placeholder="Screen cracked after a drop; touch works intermittently near the top edge."
          required
        />
        <p id="issue-context" className="text-[13px] leading-5 text-ink-secondary">Use the customer’s description. Include existing damage and any intermittent faults.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField id="priority" name="priority" label="Priority" defaultValue="normal">
            {TICKET_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>{PRIORITY_META[priority].label}</option>
            ))}
          </SelectField>
          <SelectField id="assigned_to" name="assigned_to" label="Assign to" defaultValue="">
            <option value="">Leave unassigned</option>
            {staff.map((member) => (
              <option key={member.id} value={member.id}>{member.full_name || member.email}</option>
            ))}
          </SelectField>
        </div>
      </section>

      <section className="pw-form-section space-y-4 border-t border-hairline pt-6" aria-labelledby="intake-estimate-heading">
        <div>
          <h2 id="intake-estimate-heading" className="text-[16px] font-semibold text-ink">Estimate and date</h2>
          <p className="mt-1 text-[13px] leading-5 text-ink-secondary">Optional at intake. Update these after diagnosis.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField id="estimate" name="estimate" label="Estimate" inputMode="decimal" placeholder="0.00" hint="USD" />
          <FormField id="labour" name="labour" label="Labour" inputMode="decimal" placeholder="0.00" hint="USD" />
        </div>
        <FormField id="due_at" name="due_at" type="date" label="Target date" hint="Optional" />
      </section>

      <div className="pw-form-actions -mx-2 flex flex-col gap-3 rounded-xl border border-hairline-strong bg-panel p-4 sm:static sm:mx-0 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-[13px] leading-5 text-ink-secondary">
          <p>Creates a tracking code for the customer.</p>
          <p className="mt-1">Starts at {TICKET_STATUS_META.intake.label.toLowerCase()}. Update status from the ticket.</p>
        </div>
        <SubmitButton pendingText="Creating ticket..." className="sm:w-auto sm:shrink-0">Create ticket</SubmitButton>
      </div>
    </form>
  );
}
