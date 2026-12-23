import Link from "next/link";
import { signOut } from "@/app/today/actions";

const action = "hover:underline underline-offset-4";
export function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 text-[clamp(16px,2.5vw,32px)]">
      <Link className={action} href="/">
        Daily Design Challenge
      </Link>
      <nav
        className={`flex gap-[3vw] ${home ? "text-[clamp(18px,3.125vw,40px)]" : ""}`}
      >
        {!home && (
          <Link className={action} href="/">
            Home
          </Link>
        )}
        <Link className={action} href="/gallery">
          Gallery
        </Link>
        <form action={signOut}>
          <button className={action}>Logout</button>
        </form>
      </nav>
    </header>
  );
}
