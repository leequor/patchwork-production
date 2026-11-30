import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Alert } from "@/components/ui/alert";
import { getCurrentUser } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Set a new password",
};

export const dynamic = "force-dynamic";

const linkClass =
  "tap font-sans font-semibold text-ink underline underline-offset-4 transition-colors hover:text-accent";

export default async function ResetPasswordPage() {
  if (!isSupabaseConfigured()) {
    return (
      <AuthCard
        title="Password reset unavailable"
        description="The account service is unavailable. Try again later or contact your manager."
        footer={
          <p>
            <Link href="/login" className={linkClass}>
              Back to sign in
            </Link>
          </p>
        }
      >
        <Alert tone="info">
          Password reset will be available when the account service reconnects.
        </Alert>
      </AuthCard>
    );
  }

  const user = await getCurrentUser();

  if (!user) {
    return (
      <AuthCard
        title="Reset link unavailable"
        description="Request a new reset link and open it in this browser."
        footer={
          <p>
            <Link href="/login" className={linkClass}>
              Back to sign in
            </Link>
          </p>
        }
      >
        <Link
          href="/forgot-password"
          className="primary inline-flex min-h-12 w-full items-center justify-center rounded-lg px-4 font-sans text-[14px] font-semibold transition-[filter] hover:brightness-[1.06]"
        >
          Request a new reset link
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Set a new password"
      description={`Choose a new password for ${user.email ?? "your account"}. You will sign in with it on the next screen.`}
      footer={
        <p>
          Need to start over?{" "}
          <Link href="/forgot-password" className={linkClass}>
            Request another link
          </Link>
        </p>
      }
    >
      <ResetPasswordForm />
    </AuthCard>
  );
}
