import Link from "next/link";
export function Navigation() {
  return (
    <nav
      className="flex flex-wrap items-center gap-5 font-medium underline underline-offset-4"
      aria-label="Main"
    >
      <Link href="/">Home</Link>
      <Link href="/today">Today</Link>
      <Link href="/history" prefetch={false}>
        History
      </Link>
    </nav>
  );
}
