import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { golos } from "../fonts";
export const metadata = { title: "Notebook · Daily Design Challenge" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main
      className={`${golos.className} min-h-dvh bg-white text-black leading-tight [&_button]:cursor-pointer [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_textarea]:placeholder:text-zinc-600`}
    >
      <div className="mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col px-[5%] py-8 md:py-[3vh]">
        <SiteHeader />
        <Suspense fallback={<p>Loading notebook…</p>}>{children}</Suspense>
      </div>
    </main>
  );
}
