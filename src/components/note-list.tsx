"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createClient } from "@/lib/supabase/client";

import type { Note } from "@/lib/notebook/days";

export function NoteForm({
  attemptId,
  pastDate,
  note,
  close,
}: {
  attemptId?: string;
  pastDate?: string;
  note?: Note;
  close?: () => void;
}) {
  const [body, setBody] = useState(note?.body ?? "");
  const [pending, start] = useTransition();
  const [error, setError] = useState(false);
  const router = useRouter();
  function save(remove = false) {
    if (remove && !confirm("Delete this note?")) return;
    start(async () => {
      const table = createClient().from("notes");
      const result = note
        ? await (
            remove ? table.delete() : table.update({ body: body.trim() })
          ).eq("id", note.id)
        : await table.insert({
            body: body.trim(),
            source: "me",
            ...(pastDate && !attemptId
              ? { created_at: new Date(pastDate + "T12:00:00").toISOString() }
              : {}),
            attempt_id: attemptId ?? null,
          });
      setError(Boolean(result.error));
      if (result.error) return;
      setBody("");
      close?.();
      router.refresh();
    });
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <fieldset
        disabled={pending}
        className="flex flex-wrap items-center gap-3"
      >
        <textarea
          aria-label={note ? "Edit note" : "Add a note"}
          placeholder="Add a note"
          rows={note ? 4 : 1}
          required
          maxLength={4000}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="min-w-0 flex-1 rounded-md border border-zinc-500 p-3 placeholder:text-zinc-600 dark:placeholder:text-zinc-400"
        />
        <button
          className="underline disabled:opacity-60"
          disabled={!body.trim()}
        >
          {note ? "Save" : "Add"}
        </button>
        {note && (
          <>
            <button type="button" onClick={close}>
              Cancel
            </button>
            <button
              type="button"
              className="underline"
              onClick={() => save(true)}
            >
              Delete
            </button>
          </>
        )}
      </fieldset>
      {error && <p role="alert">Couldn’t update notes. Try again.</p>}
    </form>
  );
}

export function NoteList({
  notes,
  compact,
  grouped = false,
}: {
  notes: Note[];
  compact: boolean;
  grouped?: boolean;
}) {
  const [editing, setEditing] = useState<string>();
  return (
    <ul className={compact ? "overflow-y-auto pr-2" : ""}>
      {notes.map((note) => (
        <li className="border-b border-zinc-300 py-4" key={note.id}>
          <div className="mb-2 flex items-center gap-3 text-sm">
            {note.source === "rex" && (
              <span className="rounded bg-zinc-100 px-2 py-0.5 font-medium text-black">
                Rex
              </span>
            )}
            {!grouped && (
              <time dateTime={note.created_at}>
                {note.created_at.slice(0, 10)}
              </time>
            )}
            {note.attempt_id && (
              <Link className="underline" href={`/gallery/${note.attempt_id}`}>
                Session
              </Link>
            )}
            {!compact && note.source === "me" && editing !== note.id && (
              <button
                className="ml-auto underline"
                onClick={() => setEditing(note.id)}
              >
                Edit
              </button>
            )}
          </div>
          {editing === note.id ? (
            <NoteForm note={note} close={() => setEditing(undefined)} />
          ) : (
            <p className="whitespace-pre-wrap wrap-anywhere">{note.body}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
