"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function NameForm({ name }: { name: string }) {
  const [status, setStatus] = useState("");
  const router = useRouter();
  return (
    <form
      className="grid gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        const display_name = String(
          new FormData(e.currentTarget).get("name"),
        ).trim();
        setStatus("Saving…");
        const { error } = await createClient().auth.updateUser({
          data: { display_name },
        });
        setStatus(error ? "Couldn’t save your name." : "Name saved.");
        if (!error) router.refresh();
      }}
    >
      <label htmlFor="name">Your name</label>
      <input
        className="rounded border p-2"
        id="name"
        name="name"
        defaultValue={name}
      />
      <button
        className="justify-self-start underline"
        disabled={status === "Saving…"}
      >
        Save name
      </button>
      <p role="status">{status}</p>
    </form>
  );
}
