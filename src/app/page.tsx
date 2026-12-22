import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">Daily Design Challenge</h1>
      <p className="max-w-md text-zinc-500">
        One design challenge a day. Two hours, max.
      </p>
      <Link
        href="/today"
        className="rounded-lg bg-black px-5 py-2 font-medium text-white dark:bg-white dark:text-black"
      >
        Start today&apos;s challenge
      </Link>
    </main>
  );
}
