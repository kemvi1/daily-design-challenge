import { io } from "next/cache";
import { NameForm } from "./name-form";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "../today/actions";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Settings · Daily Design Challenge" };

export default function SettingsPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-1 text-zinc-500">
          Set a password so you can sign in without waiting for an email.
        </p>
      </div>
      <Suspense fallback={<p className="text-zinc-500">Loading…</p>}>
        <SignedInSettings />
      </Suspense>
    </main>
  );
}

async function SignedInSettings() {
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/login");
  const email = String(data.claims.email ?? "");

  return (
    <>
      <NameForm name={typeof data.claims.user_metadata?.display_name === "string" ? data.claims.user_metadata.display_name : ""}/>
      <PasswordForm email={email} />
      <div className="flex items-center justify-between text-sm">
        <Link href="/today" className="underline">
          Go to today&apos;s challenge
        </Link>
        <form action={signOut}>
          <button type="submit" className="underline">
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}
