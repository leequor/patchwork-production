import type { Metadata } from "next";
import { SiteHeader, SiteFooter } from "@/components/patchwork/site-frame";
import { RecoveryPanel } from "@/components/patchwork/recovery-panel";
export const metadata: Metadata = { title: "Page not found" };
export default function NotFound() {
  return <main className="utility-page"><div className="atelier-frame">
    <SiteHeader className="atelier-header" action={{ href: "/login", label: "Staff sign in" }} showSignIn={false} />
    <div className="flex min-h-[60dvh] items-center py-10"><RecoveryPanel title="Page not found" description="This link may be incorrect or the page may have moved. Return to repair tracking to continue." /></div>
    <SiteFooter compact />
  </div></main>;
}
