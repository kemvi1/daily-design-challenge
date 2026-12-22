"use client";

import { useActionState, useState } from "react";
import { sendLoginLink, signInWithPassword, type LoginState } from "./actions";

const initial: LoginState = { status: "idle" };
const input =
  "rounded-lg border border-zinc-300 px-3 py-2 text-base dark:border-zinc-700 dark:bg-zinc-900";
const primary =
  "rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black";

export function LoginForm() {
  const [mode, setMode] = useState<"password" | "link">("password");
  const [pwState, pwAction, pwPending] = useActionState(signInWithPassword, initial);
  const [linkState, linkAction, linkPending] = useActionState(sendLoginLink, initial);

  if (mode === "link" && linkState.status === "sent") {
    return (
      <p className="rounded-lg bg-emerald-50 p-4 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
        If that address has an account, a sign-in link is on its way. It opens
        Settings, where you can set a password.
      </p>
    );
  }

  const state = mode === "password" ? pwState : linkState;
  const pending = mode === "password" ? pwPending : linkPending;

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Real email/password fields so the browser offers to save and fill them. */}
      <form
        action={mode === "password" ? pwAction : linkAction}
        className="flex w-full flex-col gap-3"
      >
        <label htmlFor="email" className="text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className={input}
        />
        {mode === "password" && (
          <>
            <label htmlFor="password" className="text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className={input}
            />
          </>
        )}
        <button type="submit" disabled={pending} className={primary}>
          {mode === "password"
            ? pending
              ? "Signing in…"
              : "Sign in"
            : pending
              ? "Sending…"
              : "Email me a sign-in link"}
        </button>
        {state.status === "error" && (
          <p role="alert" className="text-sm text-red-600">
            {state.message}
          </p>
        )}
      </form>
      <button
        type="button"
        onClick={() => setMode(mode === "password" ? "link" : "password")}
        className="self-start text-sm underline"
      >
        {mode === "password"
          ? "No password yet, or forgot it? Email me a link"
          : "Sign in with a password instead"}
      </button>
    </div>
  );
}
