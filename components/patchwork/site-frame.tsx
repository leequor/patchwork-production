import Image from "next/image";
import Link from "next/link";

import { BackLink } from "@/components/patchwork/back-link";
import { Logo } from "@/components/ui/logo";
import { APP_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";

/**
 * The public frame.
 *
 * A borderless nav over the artwork: mark on the left, the three things a
 * customer might actually want in the middle, and one high-contrast pill on the
 * right. No bar, no rule, no drop shadow — the artwork runs under all of it, so
 * a frame would only draw a box around the page.
 */

const NAV = [
  { href: "/track#stages", label: "Repair stages" },
  { href: "/status", label: "Status" },
  { href: "/track", label: "Track a repair" },
];

export function SiteHeader({
  action,
  back,
  showSignIn = true,
  className,
}: {
  /** The single right-hand control for this page. */
  action?: { href: string; label: string };
  /** The way out. Falls back to history when the caller has no route to offer. */
  back?: { href: string; label: string };
  /** Hide when the primary action already takes the visitor to sign in. */
  showSignIn?: boolean;
  className?: string;
}) {
  return (
    <header className={cn("flex items-center justify-between gap-6", className)}>
      <div className="flex min-w-0 items-center gap-3">
        <Logo />
        {back ? (
          <>
            <span aria-hidden="true" className="hidden h-4 w-px bg-hairline-strong sm:block" />
            <BackLink
              label={back.label}
              fallbackHref={back.href}
              className="hidden sm:inline-flex"
            />
          </>
        ) : null}
      </div>

      <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            data-motion="navigation"
            className="tap font-sans text-[14px] text-ink-secondary transition-colors duration-150 hover:text-ink"
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="flex shrink-0 items-center gap-4">
        {showSignIn ? (
          <Link
            href="/login"
            data-motion="navigation"
            className="tap hidden font-sans text-[14px] text-ink-secondary transition-colors hover:text-ink sm:block"
          >
            Sign in
          </Link>
        ) : null}
        <Link
          href={action?.href ?? "/track"}
          data-motion="primary"
          className="primary inline-flex min-h-11 items-center rounded-lg px-4 py-2 text-[14px] font-medium transition-colors duration-150"
        >
          {action?.label ?? "Track a repair"}
        </Link>
      </div>
    </header>
  );
}

/** The back of the claim check: the garden, a return address, and a way back. */
export function SiteFooter({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <footer className={cn("atelier-footer", compact && "is-compact", className)}>
      {!compact && <div className="footer-garden">
        <div className="footer-image"><Image src="/art/sakura-still.webp" alt="" fill sizes="(max-width: 767px) 100vw, 50vw" unoptimized /></div>
        <div className="footer-message">
          <p>Check your repair status</p>
          <span>Use the code from your receipt. No account required.</span>
          <Link href="/track#code">Enter tracking code</Link>
        </div>
      </div>}
      <div className="footer-meta">
        <Link href="/track" aria-label="Patchwork repair tracking" className="footer-wordmark">{APP_NAME}</Link>
        <nav aria-label="Footer">
          <Link href="/track#stages">Repair stages</Link>
          <Link href="/status">System status</Link>
          <Link href="/login">Staff sign in</Link>
        </nav>
        <p>Repair status and updates from your shop.</p>
      </div>
    </footer>
  );
}
