import type { Metadata } from "next";
import { StatusPanel } from "@/components/landing/status-panel";
import { SiteFooter, SiteHeader } from "@/components/patchwork/site-frame";
export const metadata: Metadata = { title: "System status" };
const HELP = [
  { title: "Website unavailable", body: "Refresh the page and check your internet connection. If the issue continues, try again later." },
  { title: "Account service unavailable", body: "Staff sign-in may be temporarily unavailable. Try again later or contact your manager." },
  { title: "Need help with a repair?", body: "Contact the shop and provide the ticket number on your receipt." },
];
export default function StatusPage() {
  return <main className="utility-page"><div className="atelier-frame">
    <SiteHeader className="atelier-header" back={{ href: "/track", label: "Back to tracking" }} />
    <div className="utility-heading"><h1>System status</h1><p>Check the website and account service.</p></div>
    <div className="status-layout">
      <section className="status-checks" aria-labelledby="checks-heading"><div className="flex flex-wrap items-center justify-between gap-4"><h2 id="checks-heading">Connection checks</h2><a href="/status" className="tap min-h-11 rounded-lg bg-raised px-4 text-[14px]">Check again</a></div><StatusPanel /></section>
      <section className="status-help"><h2>If a check fails</h2><ol>{HELP.map(item=><li key={item.title}><p>{item.title}</p><p>{item.body}</p></li>)}</ol></section>
    </div><SiteFooter compact />
  </div></main>;
}
