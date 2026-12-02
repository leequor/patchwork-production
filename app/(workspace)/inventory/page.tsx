import type { Metadata } from "next";
import { Minus, Plus } from "lucide-react";

import { addPartAction, adjustStockAction } from "@/app/actions/repair";
import { FormField } from "@/components/ui/form-field";
import { SubmitButton } from "@/components/ui/submit-button";
import { PriceEditor } from "@/components/workspace/price-editor";
import { PriceHistory } from "@/components/workspace/price-history";
import { SelectField } from "@/components/workspace/form-controls";
import { MotionRow } from "@/components/workspace/motion-row";
import { EmptyState, Feedback, PageHeader, Panel, PanelHeader, PrimaryLink, SecondaryLink } from "@/components/workspace/ui";
import { formatMoney } from "@/lib/repair/format";
import { getInventory, getPartPriceHistory } from "@/lib/repair/queries";
import { getStaff } from "@/lib/repair/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Inventory" };

const CATEGORIES = ["screen", "battery", "charging", "camera", "keyboard", "storage", "cooling", "supplies", "general"];

export default async function InventoryPage({ searchParams }: {
  searchParams: Promise<{ q?: string; notice?: string; error?: string; new?: string }>;
}) {
  const params = await searchParams;
  const [parts, staff] = await Promise.all([getInventory(params.q), getStaff()]);
  // Price history is supplementary; the parts list remains available if it fails.
  const priceHistory = await getPartPriceHistory(parts.map((part) => part.id)).catch(() => []);
  const historyByPart = new Map<string, typeof priceHistory>();
  for (const event of priceHistory) {
    const list = historyByPart.get(event.part_id) ?? [];
    list.push(event);
    historyByPart.set(event.part_id, list);
  }
  const canManage = staff?.role !== "user";
  const lowStock = parts.filter((part) => part.stock <= part.reorder_level);
  const stockValue = parts.reduce((total, part) => total + part.stock * part.cost_cents, 0);
  const openForm = params.new === "1" && canManage;
  const searchQuery = params.q ? "q=" + encodeURIComponent(params.q) : "";
  const inventoryHref = "/inventory" + (searchQuery ? "?" + searchQuery : "");
  const addPartHref = "/inventory?" + (searchQuery ? searchQuery + "&" : "") + "new=1";

  return (
    <div className="pw-page">
      <PageHeader
        title="Inventory"
        description="Check stock, update part prices, and review price history."
        actions={canManage ? openForm ? <SecondaryLink href={inventoryHref}>Close add part</SecondaryLink> : <PrimaryLink href={addPartHref}>Add part</PrimaryLink> : undefined}
      />
      <Feedback notice={params.notice} error={params.error} />

      {openForm ? (
        <Panel className="mt-4">
          <PanelHeader title="Add a part" detail="The part will be available when adding items to a ticket." />
          <form action={addPartAction} className="space-y-6 px-5 pb-5">
            <fieldset className="pw-form-section">
              <legend className="mb-3 text-[14px] font-semibold text-ink">Part details</legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <FormField id="sku" name="sku" label="SKU" placeholder="SCR-IP15-OEM" required />
                <div className="lg:col-span-2"><FormField id="name" name="name" label="Part name" placeholder="iPhone 15 OLED assembly" required /></div>
                <SelectField id="category" name="category" label="Category" defaultValue="general">
                  {CATEGORIES.map((category) => <option key={category} value={category}>{category[0].toUpperCase() + category.slice(1)}</option>)}
                </SelectField>
              </div>
            </fieldset>
            <fieldset className="pw-form-section border-t border-hairline pt-5">
              <legend className="pr-3 text-[14px] font-semibold text-ink">Stock and pricing</legend>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                <FormField id="stock" name="stock" type="number" min={0} label="Stock" defaultValue={0} />
                <FormField id="reorder_level" name="reorder_level" type="number" min={0} label="Reorder at" defaultValue={2} />
                <FormField id="cost" name="cost" label="Cost" inputMode="decimal" placeholder="0.00" />
                <FormField id="price" name="price" label="Sell price" inputMode="decimal" placeholder="0.00" />
                <FormField id="supplier" name="supplier" label="Supplier" placeholder="Optional" />
              </div>
            </fieldset>
            <div className="pw-form-actions flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-4">
              <SecondaryLink href={inventoryHref}>Cancel</SecondaryLink>
              <SubmitButton pendingText="Adding...">Add to inventory</SubmitButton>
            </div>
          </form>
        </Panel>
      ) : null}

      <Panel className="mt-4 overflow-hidden">
        <PanelHeader title="Parts" detail={parts.length + " part" + (parts.length === 1 ? "" : "s") + (params.q ? " matching your search" : " shown")} />
        <form action="/inventory" method="get" className="pw-toolbar flex flex-wrap items-end gap-3 border-y border-hairline p-4">
          {openForm ? <input type="hidden" name="new" value="1" /> : null}
          <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
            <FormField id="inventory-search" name="q" type="search" label="Search inventory" defaultValue={params.q} placeholder="Part, SKU, category, or supplier" />
          </div>
          <button type="submit" data-motion="primary" className="primary inline-flex h-11 items-center justify-center rounded px-4 text-[14px] font-semibold">Search</button>
          {params.q ? <SecondaryLink href={openForm ? "/inventory?new=1" : "/inventory"}>Clear</SecondaryLink> : null}
        </form>

        {parts.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title={params.q ? "No matching parts" : "No parts yet"}
              body={params.q ? "Try another part name, SKU, category, or supplier." : canManage ? "Add a part with its stock level and price to use it on repairs." : "An owner or manager can add parts and set stock levels."}
              action={params.q ? <SecondaryLink href={openForm ? "/inventory?new=1" : "/inventory"}>Clear search</SecondaryLink> : canManage && !openForm ? <PrimaryLink href={addPartHref}>Add part</PrimaryLink> : undefined}
            />
          </div>
        ) : (
          <div className="pw-table-wrap overflow-x-auto">
            <table className="pw-table pw-table--stack w-full border-collapse text-left">
              <caption className="sr-only">Parts with current stock, reorder levels, pricing, price history, and stock adjustments.</caption>
              <thead><tr className="text-[13px] text-ink-secondary">
                <th scope="col" className="px-4 py-3 font-medium md:w-[34%]">Part</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">In stock</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Reorder at</th>
                <th scope="col" className="px-4 py-3 font-medium">Price and history</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Adjust stock</th>
              </tr></thead>
              <tbody>{parts.map((part) => {
                const low = part.stock <= part.reorder_level;
                return (
                  <MotionRow key={part.id} className="border-t border-hairline transition-colors hover:bg-raised/60">
                    <td data-label="Part" className="pw-table-primary px-4 py-4 align-top">
                      <p className="text-[14px] font-semibold text-ink">{part.name}</p>
                      <p className="mt-1 text-[13px] text-ink-secondary"><span className="mono-id">{part.sku}</span><span className="ml-2 capitalize">{part.category}</span></p>
                      {part.supplier ? <p className="mt-1 text-[13px] text-ink-secondary">{part.supplier}</p> : null}
                      {low ? <p className="mt-2 text-[13px] font-medium text-warn">{part.stock === 0 ? "Out of stock" : "Reorder needed"}</p> : null}
                    </td>
                    <td data-label="In stock" className="px-4 py-4 text-right align-top text-[14px] font-semibold tabular-nums text-ink">{part.stock}</td>
                    <td data-label="Reorder at" className="px-4 py-4 text-right align-top text-[14px] tabular-nums text-ink-secondary">{part.reorder_level}</td>
                    <td data-label="Price and history" className="px-4 py-4 align-top">
                      {canManage ? <PriceEditor partId={part.id} partName={part.name} priceCents={part.price_cents} costCents={part.cost_cents} /> : <><p className="figure text-[14px] text-ink">{formatMoney(part.price_cents)}</p><p className="mt-1 text-[13px] text-ink-secondary">Cost <span className="figure">{formatMoney(part.cost_cents)}</span></p></>}
                      <PriceHistory events={historyByPart.get(part.id) ?? []} />
                    </td>
                    <td data-label="Adjust stock" className="pw-table-actions px-4 py-4 align-top">
                      <div className="flex gap-2 md:justify-end">
                        {canManage ? <>
                          <form action={adjustStockAction}>
                            <input type="hidden" name="part_id" value={part.id} /><input type="hidden" name="delta" value="-1" />
                            <button type="submit" data-motion="icon" disabled={part.stock === 0} className="grid h-11 w-11 place-items-center rounded border border-hairline-strong bg-raised text-ink-secondary transition-colors hover:bg-overlay hover:text-ink disabled:cursor-not-allowed disabled:opacity-40" aria-label={"Remove one " + part.name}><Minus aria-hidden="true" className="h-4 w-4" /></button>
                          </form>
                          <form action={adjustStockAction}>
                            <input type="hidden" name="part_id" value={part.id} /><input type="hidden" name="delta" value="1" />
                            <button type="submit" data-motion="icon" className="grid h-11 w-11 place-items-center rounded border border-hairline-strong bg-raised text-ink-secondary transition-colors hover:bg-overlay hover:text-ink" aria-label={"Add one " + part.name}><Plus aria-hidden="true" className="h-4 w-4" /></button>
                          </form>
                        </> : <span className="text-[13px] text-ink-secondary">Manager-managed</span>}
                      </div>
                    </td>
                  </MotionRow>
                );
              })}</tbody>
            </table>
          </div>
        )}
        {parts.length > 0 ? <div className="pw-summary flex flex-wrap gap-x-6 gap-y-2 border-t border-hairline px-4 py-3 text-[13px] text-ink-secondary"><span>{lowStock.length} of the shown parts at or below reorder level</span><span>Shown stock at cost: <span className="figure text-ink">{formatMoney(stockValue)}</span></span></div> : null}
      </Panel>
      <p className="mt-3 max-w-[75ch] text-[13px] leading-5 text-ink-secondary">Stock updates when parts are attached to a ticket. Owners and managers can adjust stock here.</p>
    </div>
  );
}
