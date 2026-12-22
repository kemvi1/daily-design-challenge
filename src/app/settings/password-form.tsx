"use client";

import { useActionState } from "react";
import { setPassword, type PasswordState } from "./actions";

const initial: PasswordState = { status: "idle" };
const input =
  "rounded-lg border border-zinc-300 px-3 py-2 text-base dark:border-zinc-700 dark:bg-zinc-900";

export function PasswordForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(setPassword, initial);

  return (
    <form action={action} className="flex w-full flex-col gap-3">
      {/* Hidden username field so password managers save the pair correctly. */}
      <input type="email" name="email" value={email} autoComplete="username" readOnly hidden />
      <label htmlFor="password" className="text-sm font-medium">
        New password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        className={input}
      />
      <label htmlFor="confirm" className="text-sm font-medium">
        Type it again
      </label>
      <input
        id="confirm"
        name="confirm"
        type="password"
        required
        minLength={8}
        autoComplete="new-password"
        className={input}
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-black px-4 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-black"
      >
        {pending ? "Saving…" : "Save password"}
      </button>
      {state.status === "saved" && (
        <p role="status" className="text-sm text-emerald-700 dark:text-emerald-400">
          Saved. Next time, sign in with your email and this password.
        </p>
      )}
      {state.status === "error" && (
        <p role="alert" className="text-sm text-red-600">
          {state.message}
        </p>
      )}
    </form>
  );
}
