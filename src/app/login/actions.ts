"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { status: "idle" | "sent" | "error"; message?: string };

const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

/** Signs in with email and password, then goes to Today. */
export async function signInWithPassword(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!validEmail(email) || !password) {
    return { status: "error", message: "Enter your email and password." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // One message for every failure, so the form never reveals which accounts exist.
    return { status: "error", message: "That email and password didn't match." };
  }
  redirect("/today");
}

/**
 * Emails a one-time sign-in link: for the first sign-in or a forgotten
 * password. Lands on Settings, where a password can be set.
 */
export async function sendLoginLink(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  if (!validEmail(email)) {
    return { status: "error", message: "Enter a valid email address." };
  }

  const origin = (await headers()).get("origin") ?? "";
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=/settings`,
      shouldCreateUser: false,
    },
  });

  // Don't reveal whether the address has an account.
  if (error && !/signups? not allowed|not found/i.test(error.message)) {
    return { status: "error", message: error.message };
  }
  return { status: "sent" };
}
