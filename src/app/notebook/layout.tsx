import { Suspense } from "react";
import { Navigation } from "@/components/navigation";
export const metadata = { title: "Notebook · Daily Design Challenge" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto grid w-full max-w-4xl gap-6 p-4 sm:p-8">
      <Navigation />
      <Suspense fallback={<p>Loading notebook…</p>}>{children}</Suspense>
    </main>
  );
}
