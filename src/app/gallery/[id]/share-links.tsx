"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function ShareLinks({ id }: { id: string }) {
  const [links, setLinks] = useState<string[]>([]);
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState("Loading links…");
  useEffect(() => {
    let active = true;
    void createClient()
      .from("shares")
      .select("token")
      .eq("attempt_id", id)
      .is("revoked_at", null)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          setMessage("Couldn’t load links. Reload to try again.");
          return;
        }
        setLinks(data.map((r) => r.token));
        setMessage("");
        setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [id]);
  function url(token: string) {
    return window.location.origin + "/s/" + token;
  }
  async function copy(token: string) {
    try {
      await navigator.clipboard.writeText(url(token));
      setMessage("Link copied.");
    } catch {
      setMessage("Select the link below and copy it manually.");
    }
  }
  async function share() {
    setBusy(true);
    const { data, error } = await createClient()
      .from("shares")
      .insert({ attempt_id: id })
      .select("token")
      .single();
    if (error) setMessage("Couldn’t create link. Try again.");
    else {
      setLinks([data.token, ...links]);
      await copy(data.token);
    }
    setBusy(false);
  }
  async function revoke(token: string) {
    setBusy(true);
    const { error } = await createClient()
      .from("shares")
      .update({ revoked_at: new Date().toISOString() })
      .eq("token", token)
      .eq("attempt_id", id)
      .select("token")
      .single();
    if (error) setMessage("Couldn’t confirm revocation. Reload to check.");
    else {
      setLinks(links.filter((t) => t !== token));
      setMessage("Link revoked.");
    }
    setBusy(false);
  }
  return (
    <section className="grid gap-3">
      <h2>Share session</h2>
      <p>
        Anyone with a link can see the brief, worksheet and critiques and
        download the files. You can revoke each link. File URLs already issued
        work for up to 10 minutes.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button disabled={busy} onClick={share}>
          Share
        </button>
        <span role="status">{message}</span>
      </div>
      {links.map((t, i) => (
        <div className="flex flex-wrap items-end gap-2" key={t}>
          <label className="flex-auto text-sm">
            Active link {i + 1}
            <input readOnly value={url(t)} onFocus={(e) => e.target.select()} />
          </label>
          <button onClick={() => copy(t)}>Copy</button>
          <button disabled={busy} onClick={() => revoke(t)}>
            Revoke
          </button>
        </div>
      ))}
    </section>
  );
}
