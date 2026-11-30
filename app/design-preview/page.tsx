import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/patchwork/site-frame";
export const metadata: Metadata = { title: "Site preview" };
export const dynamic = "force-dynamic";
const GROUPS = [
  { title: "Customer pages", links: [ ["Repair tracking", "/track", "Tracking form and repair stages"], ["Repair status", "/design-preview/tracking", "Customer updates for a sample repair"], ["System status", "/status", "Website and account connection checks"] ] },
  { title: "Staff access", links: [ ["Sign in", "/login", "Staff email and password"], ["Forgot password", "/forgot-password", "Request a reset link"], ["Set password", "/design-preview/reset-password", "Password form with preview state"], ["Staff invitation", "/register", "Account access instructions"] ] },
  { title: "Workspace", links: [ ["Overview", "/design-preview/workspace", "Queue, selected repair and shop totals"], ["Tickets", "/design-preview/tickets", "Repair list and filters"], ["Customers", "/design-preview/customers", "Customer records and contact information"], ["Inventory", "/design-preview/inventory", "Parts, stock and price controls"], ["Invoices", "/design-preview/invoices", "Invoice list and payment status"], ["Team", "/design-preview/team", "Staff accounts and access levels"] ] },
  { title: "Records and forms", links: [ ["Repair detail", "/design-preview/tickets/preview-ticket-1", "Status, notes, parts and invoice"], ["Customer detail", "/design-preview/customers/preview-customer-1", "Contact, devices and repair history"], ["New intake", "/design-preview/tickets/new", "Customer, device and repair details"], ["New customer", "/design-preview/customers/new", "Contact information and notes"] ] },
  { title: "Interface states", links: [ ["Feedback and loading", "/design-preview/states", "Empty records, errors, fields and loading"], ["Repair not found", "/design-preview/tracking?state=not-found", "Unmatched tracking code"], ["Records unavailable", "/design-preview/tracking?state=unavailable", "Connection failure with retry guidance"], ["Page not found", "/preview-missing-page", "Missing-page recovery"] ] },
];
export default function SitePreview() {
  if(process.env.NEXT_PUBLIC_DESIGN_PREVIEW !== "true") notFound();
  return <main className="utility-page"><div className="atelier-frame">
    <SiteHeader className="atelier-header" action={{href:"/track",label:"Open website"}} showSignIn={false} />
    <div className="utility-heading"><h1>Site preview</h1><p>Review the customer pages and staff workspace. Staff screens use sample records; live shop data is not changed.</p></div>
    <div className="grid gap-10 pb-16 lg:grid-cols-2">{GROUPS.map(group=><section key={group.title} className="min-w-0"><h2 className="mb-4 text-[20px] font-medium tracking-[-0.02em]">{group.title}</h2><div className="review-list">{group.links.map(([label,href,description])=><Link key={href} href={href}><strong className="text-[16px] font-medium">{label}</strong><span>{description}</span><ArrowUpRight size={18} aria-hidden="true" /></Link>)}</div></section>)}</div>
    <SiteFooter compact />
  </div></main>;
}
