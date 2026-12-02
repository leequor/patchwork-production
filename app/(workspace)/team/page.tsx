import type { Metadata } from "next";

import { inviteStaffAction, updateRoleAction } from "@/app/actions/repair";
import { FormField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { SelectControl, SelectField } from "@/components/workspace/form-controls";
import { EmptyState, Feedback, PageHeader, Panel, PanelHeader, PrimaryLink } from "@/components/workspace/ui";
import { ROLE_LABELS } from "@/lib/repair/format";
import { getDashboardData, getStaffProfiles } from "@/lib/repair/queries";
import { getStaff } from "@/lib/repair/session";
import { initials } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Team" };

export default async function TeamPage({ searchParams }: {
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const params = await searchParams;
  const [staff, profiles, dashboard] = await Promise.all([getStaff(), getStaffProfiles(), getDashboardData()]);
  const canManage = staff?.role !== "user";
  const isOwner = staff?.role === "superadmin";
  const load = new Map(dashboard.teamLoad.map((member) => [member.id, member]));

  return (
    <div className="pw-page">
      <PageHeader title="Team" description="Staff accounts, assigned repairs, and access levels." actions={canManage ? <PrimaryLink href="#add-staff">Add staff</PrimaryLink> : undefined} />
      <Feedback notice={params.notice} error={params.error} />
      <div className="pw-detail-layout mt-4 grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Panel className="min-w-0 overflow-hidden">
          <PanelHeader title="Staff" detail={profiles.length + " account" + (profiles.length === 1 ? "" : "s") + " · " + dashboard.openCount + " open jobs across the shop"} />
          {profiles.length === 0 ? (
            <div className="p-4"><EmptyState title="No staff accounts to show" body={canManage ? "Use Add staff to create an account and assign a role." : "Ask an owner or manager to check the staff list."} action={canManage ? <PrimaryLink href="#add-staff">Add staff</PrimaryLink> : undefined} /></div>
          ) : (
            <div className="pw-table-wrap overflow-x-auto">
              <table className="pw-table pw-table--stack w-full border-collapse text-left">
                <caption className="sr-only">Staff accounts with current role, repair workload, and permitted role changes.</caption>
                <thead><tr className="text-[13px] text-ink-secondary">
                  <th scope="col" className="px-4 py-3 font-medium">Team member</th>
                  <th scope="col" className="px-4 py-3 font-medium">Role</th>
                  <th scope="col" className="px-4 py-3 font-medium">Repairs</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium">Manage access</th>
                </tr></thead>
                <tbody>{profiles.map((member) => {
                  const memberLoad = load.get(member.id);
                  const canEditMember = canManage && (isOwner || member.role !== "superadmin");
                  return (
                    <tr key={member.id} className="border-t border-hairline">
                      <td data-label="Team member" className="pw-table-primary px-4 py-4 align-top">
                        <div className="flex min-w-0 items-start gap-3">
                          <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-raised text-[14px] font-semibold text-ink">{initials(member.full_name || member.email)}</span>
                          <span className="min-w-0">
                            <span className="block break-words text-[14px] font-semibold text-ink">{member.full_name || member.email}{member.id === staff?.id ? <span className="ml-2 text-[13px] font-normal text-ink-secondary">you</span> : null}</span>
                            <span className="mt-1 block break-all text-[13px] text-ink-secondary">{member.email}</span>
                          </span>
                        </div>
                      </td>
                      <td data-label="Role" className="px-4 py-4 align-top text-[14px] text-ink-secondary">{ROLE_LABELS[member.role]}</td>
                      <td data-label="Repairs" className="px-4 py-4 align-top text-[13px] leading-6 text-ink-secondary"><span className="block whitespace-nowrap"><span className="tabular-nums text-ink">{memberLoad?.open ?? 0}</span> open</span><span className="block whitespace-nowrap"><span className="tabular-nums text-ink">{memberLoad?.active ?? 0}</span> in repair</span></td>
                      <td data-label="Manage access" className="pw-table-actions px-4 py-4 align-top">
                        {canEditMember ? (
                          <form action={updateRoleAction} className="flex flex-wrap items-center gap-2 md:flex-nowrap md:justify-end">
                            <input type="hidden" name="profile_id" value={member.id} />
                            <label className="sr-only" htmlFor={"role-" + member.id}>Role for {member.full_name || member.email}</label>
                            <SelectControl id={"role-" + member.id} name="role" defaultValue={member.role} wrapperClassName="min-w-[140px] flex-1 md:w-36 md:flex-none">
                              {isOwner ? <option value="superadmin">Owner</option> : null}
                              <option value="admin">Manager</option><option value="user">Technician</option>
                            </SelectControl>
                            <button type="submit" data-motion="secondary" className="inline-flex h-11 shrink-0 items-center justify-center rounded bg-raised px-3 text-[14px] font-medium text-ink transition-colors hover:bg-overlay">Save</button>
                          </form>
                        ) : <span className="block text-[13px] text-ink-secondary md:text-right">{member.role === "superadmin" ? "Owner-managed" : "Manager-managed"}</span>}
                      </td>
                    </tr>
                  );
                })}</tbody>
              </table>
            </div>
          )}
        </Panel>

        <div className="grid min-w-0 content-start gap-5">
          {canManage ? (
            <Panel className="p-5">
              <h2 id="add-staff" className="scroll-mt-24 text-[16px] font-semibold text-ink">Add staff</h2>
              <p className="mt-2 text-[13px] leading-5 text-ink-secondary">Creates a confirmed account. Share the temporary password privately. Staff can reset it through Forgot password.</p>
              <form action={inviteStaffAction} className="mt-5 space-y-4">
                <fieldset className="pw-form-section space-y-4">
                  <legend className="sr-only">Staff account details</legend>
                  <FormField id="full_name" name="full_name" label="Name" placeholder="Rian Sabrido" required />
                  <FormField id="email" name="email" type="email" label="Email" placeholder="tech@patchwork.test" required />
                  <FormField id="password" name="password" type="text" label="Temporary password" placeholder="At least 8 characters" required />
                  <SelectField id="role" name="role" label="Role" defaultValue="user"><option value="user">Technician</option><option value="admin">Manager</option>{isOwner ? <option value="superadmin">Owner</option> : null}</SelectField>
                </fieldset>
                <div className="pw-form-actions border-t border-hairline pt-4"><SubmitButton pendingText="Creating account...">Create staff account</SubmitButton></div>
              </form>
            </Panel>
          ) : (
            <Panel className="p-5"><h2 className="text-[16px] font-semibold text-ink">Your access</h2><p className="mt-2 text-[13px] leading-5 text-ink-secondary">Your account is a technician. Ask an owner or manager to change roles or add staff.</p></Panel>
          )}
          <Panel>
            <PanelHeader title="Access levels" detail="What each role can manage." />
            <dl className="pw-record-list divide-y divide-hairline px-5 pb-2 text-[13px] leading-5">
              <div className="pb-4"><dt className="font-semibold text-ink">Owner</dt><dd className="mt-1 text-ink-secondary">Full access, including staff accounts and owner roles.</dd></div>
              <div className="py-4"><dt className="font-semibold text-ink">Manager</dt><dd className="mt-1 text-ink-secondary">Tickets, customers, inventory, invoices, and staff roles.</dd></div>
              <div className="py-4"><dt className="font-semibold text-ink">Technician</dt><dd className="mt-1 text-ink-secondary">Day-to-day tickets and customer work.</dd></div>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}
