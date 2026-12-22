import { Suspense } from "react";
import { io } from "next/cache";
import { AttemptReview, type Review } from "@/components/attempt-review";
import { createClient } from "@/lib/supabase/server";
import { finished } from "@/lib/history";
export const metadata = {
  title: "Shared session",
  robots: { index: false },
  referrer: "no-referrer",
};
type Props = { params: Promise<{ token: string }> };
export default function Shared(props: Props) {
  return (
    <main className="mx-auto w-full max-w-4xl p-4 sm:p-8">
      <Suspense fallback={<p>Loading session…</p>}>
        <Content {...props} />
      </Suspense>
    </main>
  );
}
async function Content({ params }: Props) {
  await io();
  const { token } = await params;
  const inactive = <p>This link isn&apos;t active</p>;
  if (!/^[a-f0-9]{64}$/.test(token)) return inactive;
  const db = await createClient();
  const { data } = await db
    .rpc("get_shared_attempt", { p_token: token })
    .maybeSingle<Review>();
  if (!data || !finished(data.status)) return inactive;
  return <AttemptReview row={data} token={token} />;
}
