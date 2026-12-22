import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in · Daily Design Challenge" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center gap-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-1 text-zinc-500">
          Your browser can save your email and password, and you stay signed
          in on this device until you sign out.
        </p>
      </div>
      <LoginForm />
    </main>
  );
}
