import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";

import { ShiftBoard } from "@/components/auth/shift-board";
import { RepairTree } from "@/components/landing/repair-tree";
import { Logo } from "@/components/ui/logo";

import "./auth-garden.css";

/** The staff counterfoil belongs to the same garden as the customer claim check. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="atelier-auth">
      <section className="auth-garden">
        <RepairTree className="tracker-film" controlPosition="auth-playback" />
        <div className="tracker-scrim" aria-hidden="true" />
        <div className="auth-garden-header">
          <Logo />
          <Link href="/status">System status</Link>
        </div>
        <div className="auth-garden-copy rise">
          <h1>Repair workspace</h1>
          <p>Manage repairs, customers, parts, and invoices.</p>
          <Link href="/track">Track a repair <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </section>
      <section className="auth-form-column">
        <div>
          <div className="auth-counterfoil rise">
            <div className="claim-stub"><span>Repair desk</span><span>Staff copy</span></div>
            <div className="auth-counterfoil-content">{children}</div>
          </div>
          <ShiftBoard />
          <Link href="/track" className="tap mt-3 min-h-10 text-sm text-ink-secondary hover:text-ink md:hidden">Back to repair tracking</Link>
        </div>
      </section>
    </main>
  );
}
