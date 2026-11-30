import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/patchwork/site-frame";
import { RecoveryPanel } from "@/components/patchwork/recovery-panel";
import { EmptyState, Feedback, SecondaryLink } from "@/components/workspace/ui";
import { FormField } from "@/components/ui/form-field";
import { LoadingState } from "@/components/workspace/loading-state";
export const metadata: Metadata = { title: "Interface states preview" };
export const dynamic = "force-dynamic";
export default function InterfaceStates() {
  if(process.env.NEXT_PUBLIC_DESIGN_PREVIEW !== "true") notFound();
  return <main className="utility-page"><div className="atelier-frame">
    <SiteHeader className="atelier-header" action={{href:"/design-preview",label:"All screens"}} showSignIn={false} />
    <div className="utility-heading"><h1>Interface states</h1><p>Examples of feedback, loading, empty records, and field states.</p></div>
    <div className="space-y-10 pb-16">
      <section><h2 className="mb-4 text-[20px] font-medium">Empty records</h2><EmptyState title="No repairs found" body="Try another search or clear the filters." action={<SecondaryLink href="/design-preview/tickets">View tickets</SecondaryLink>} /></section>
      <section className="rounded-xl bg-panel p-6"><h2 className="text-[20px] font-medium">Feedback</h2><Feedback notice="Example: the repair was updated." /><Feedback error="Example: unable to save the repair. Try again." /></section>
      <section className="rounded-xl bg-panel p-6"><h2 className="mb-5 text-[20px] font-medium">Fields</h2><div className="grid gap-6 sm:grid-cols-2"><FormField id="preview-contact" label="Email" type="email" defaultValue="customer@example.com" hint="Optional contact email" /><FormField id="preview-invalid" label="Email with an error" type="email" defaultValue="invalid-address" error="Enter a valid email address." /><FormField id="preview-disabled" label="Disabled field" defaultValue="Unavailable" disabled hint="This field is currently unavailable." /><FormField id="preview-readonly" label="Read-only field" defaultValue="PW-1041" readOnly hint="This value cannot be edited." /></div></section>
      <section><h2 className="mb-4 text-[20px] font-medium">Loading</h2><LoadingState /></section>
      <section><h2 className="mb-4 text-[20px] font-medium">Connection error</h2><RecoveryPanel title="Records unavailable" description="We cannot load the repair records right now. Try again later or contact the shop." /></section>
      <Link href="/design-preview" className="tap min-h-11 text-[14px] text-ink-secondary">Back to all screens</Link>
    </div><SiteFooter compact />
  </div></main>;
}
