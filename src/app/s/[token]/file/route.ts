import "server-only";
import { createClient } from "@supabase/supabase-js";
import { listedFile, finished } from "@/lib/history";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const path = new URL(request.url).searchParams.get("path");
  const key = process.env.SUPABASE_SECRET_KEY;
  const missing = new Response(null, {
    status: 404,
    headers: { "Cache-Control": "no-store" },
  });
  if (!key || !path || !/^[a-f0-9]{64}$/.test(token)) return missing;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: share } = await db
    .from("shares")
    .select("user_id,attempt:attempts!inner(id,user_id,status,artifacts)")
    .eq("token", token)
    .is("revoked_at", null)
    .maybeSingle<{
      user_id: string;
      attempt: {
        id: string;
        user_id: string;
        status: string;
        artifacts: unknown;
      };
    }>();
  const attempt = share?.attempt;
  if (
    !attempt ||
    attempt.user_id !== share.user_id ||
    !finished(attempt.status) ||
    !listedFile(path, attempt)
  )
    return missing;
  const { data } = await db.storage
    .from("work")
    .createSignedUrl(path, 600, { download: true });
  if (!data) return missing;
  return new Response(null, {
    status: 302,
    headers: {
      Location: data.signedUrl,
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
