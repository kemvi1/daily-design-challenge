import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  elapsed,
  limit,
  localDate,
  stageAt,
  type Attempt,
  type Artifact,
  type Stage,
} from "@/lib/session";
import {
  missingForFinish,
  snapshotSuccess,
  usesV2,
  type Mode,
} from "@/lib/worksheet";

type Edit = Partial<Pick<Attempt, "worksheet" | "self_score" | "artifacts">>;
export type Controls = {
  start: (mode: Mode) => void;
  change: (edit: Edit) => void;
  attach: (item: Artifact) => void;
  pause: (reason: string) => void;
  resume: () => void;
  close: () => void;
  openStage: (stage: Stage) => void;
};
export function useSession() {
  const [view, setView] = useState<{
    row: Attempt;
    seconds: number;
    note: string;
    controls: Controls;
    locked: boolean;
  }>();
  const [message, setMessage] = useState("Loading today’s challenge…");
  useEffect(() => {
    const db = createClient();
    const date = localDate();
    let stopped = false,
      busy = false,
      pending = false,
      dirty = false,
      conflict = false;
    let row: Attempt;
    let note = "";
    let retryAt = 0;
    let debounce: number, interval: number;
    function render() {
      if (!stopped)
        setView({
          row,
          seconds: elapsed(row, Date.now()),
          note,
          controls,
          locked:
            conflict ||
            row.status !== "in_progress" ||
            elapsed(row, Date.now()) >= limit,
        });
    }
    // After midnight, reload only a challenge that hasn't started. A running,
    // paused or closed session stays on screen so late sessions can finish.
    function today() {
      if (localDate() === date || row?.status !== "assigned") return true;
      window.location.reload();
      return false;
    }
    async function start(mode: Mode) {
      if (busy || row.status !== "assigned" || !today()) return;
      busy = true;
      note = "Starting…";
      render();
      // Persist the choice before starting the clock. A stale tab can't
      // change a mode once the attempt has left the assigned state.
      if (usesV2(row.brief, row.worksheet)) {
        const { data, error } = await db
          .from("attempts")
          .update({ worksheet: { ...row.worksheet, mode } })
          .eq("id", row.id)
          .eq("status", "assigned")
          .eq("updated_at", row.updated_at)
          .select("updated_at")
          .maybeSingle();
        if (!data) {
          busy = false;
          note = error
            ? "Couldn’t save practice mode. Try again."
            : "Session changed elsewhere. Reload to see the saved version.";
          render();
          return;
        }
        row = { ...row, updated_at: data.updated_at };
      }
      const { data, error } = await db.rpc("start_attempt", {
        p_attempt: row.id,
      });
      busy = false;
      if (error || !data) note = "Couldn’t start. Try again.";
      else {
        row = data;
        note = "";
      }
      tick();
    }
    function prepareWorksheet(seconds: number, tab?: Stage) {
      if (
        !["in_progress", "paused"].includes(row.status) ||
        !usesV2(row.brief, row.worksheet)
      ) return false;
      // Make-ups start directly from the calendar, without a mode picker.
      const w = row.worksheet.mode
        ? row.worksheet
        : { ...row.worksheet, mode: "standard" };
      const worksheet = snapshotSuccess(w, seconds, tab);
      if (worksheet === row.worksheet) return false;
      row = { ...row, worksheet };
      dirty = true;
      return true;
    }
    // Send only one snapshot at a time. Edits made during a request stay in
    // the draft and the next write uses the returned database revision.
    async function save() {
      if (stopped || conflict || !row.started_at || !today()) return;
      if (busy) {
        pending = true;
        return;
      }
      busy = true;
      window.clearTimeout(debounce);
      const active_seconds = elapsed(row, Date.now());
      prepareWorksheet(active_seconds);
      const snapshot = row;
      const { worksheet, artifacts, self_score, pauses, status } = snapshot;
      note = "Saving…";
      render();
      const { data, error } = await db
        .from("attempts")
        .update({
          worksheet,
          artifacts,
          self_score,
          pauses,
          status,
          active_seconds,
        })
        .eq("id", row.id)
        .eq("updated_at", row.updated_at)
        .select("updated_at")
        .maybeSingle();
      busy = false;
      if (error) {
        retryAt = Date.now() + 5000;
        dirty = true;
        note = "Save failed. Retrying…";
      } else if (!data) {
        conflict = true;
        note = "Session changed elsewhere. Reload to see the saved version.";
      } else {
        retryAt = 0;
        dirty = row !== snapshot;
        row = {
          ...row,
          updated_at: data.updated_at,
          active_seconds: Math.max(row.active_seconds, active_seconds),
        };
        note = dirty ? "Unsaved changes" : "Saved";
      }
      render();
      if (pending && (!data || status !== "closed" || dirty)) {
        pending = false;
        void save();
      }
    }
    function transition(
      status: "paused" | "closed" | "in_progress",
      reason = "",
    ) {
      if (
        conflict ||
        !today() ||
        !["paused", "in_progress"].includes(row.status)
      )
        return;
      const now = Date.now(),
        stamp = new Date(now).toISOString();
      const seconds = elapsed(row, now);
      if (seconds >= limit) status = "closed";
      else if (status === "closed" && missingForFinish(row).length) return;
      prepareWorksheet(seconds);
      const pauses =
        status === "paused"
          ? [...row.pauses, { start: stamp, end: null, reason }]
          : row.pauses.map((p) => (p.end ? p : { ...p, end: stamp }));
      row = { ...row, status, pauses, active_seconds: seconds };
      dirty = true;
      render();
      void save();
    }
    function change(edit: Edit) {
      const seconds = elapsed(row, Date.now());
      if (
        conflict ||
        row.status !== "in_progress" ||
        seconds >= limit ||
        !today()
      )
        return;
      // An edit can arrive across the Test boundary before the next tick.
      prepareWorksheet(seconds);
      row = { ...row, ...edit, worksheet: { ...row.worksheet, ...edit.worksheet } };
      dirty = true;
      note = "Unsaved changes";
      render();
      window.clearTimeout(debounce);
      debounce = window.setTimeout(save, 500);
    }
    const controls: Controls = {
      start,
      change,
      attach: (item) => {
        change({ artifacts: [...row.artifacts, item] });
        if (dirty) void save();
      },
      pause: (reason) => transition("paused", reason),
      resume: () => transition("in_progress"),
      close: () => transition("closed"),
      openStage: (stage) => {
        if (stopped || conflict || !today()) return;
        const changed = prepareWorksheet(elapsed(row, Date.now()), stage);
        if (changed || row.status === "in_progress") void save();
        if (changed) render();
      },
    };
    function tick() {
      if (stopped || !today() || conflict) return;
      const seconds = elapsed(row, Date.now());
      if (row.status === "in_progress" && seconds >= limit) {
        transition("closed");
        return;
      }
      const changed = prepareWorksheet(seconds);
      const due =
        row.status === "in_progress" &&
        (seconds - row.active_seconds >= 15 ||
          stageAt(seconds) !== stageAt(row.active_seconds));
      if (changed || (!busy && Date.now() >= retryAt && (retryAt > 0 || due)))
        void save();
      render();
    }
    function flush() {
      if (!row) return;
      if (!document.hidden) tick();
      else if (dirty && !busy) void save();
    }
    async function load() {
      // A running make-up comes first: Today shows it until it's closed.
      // A daily session started before midnight and touched in the last two
      // hours also continues instead of being archived by today's assignment.
      const yesterday = localDate(new Date(Date.now() - 864e5));
      const { data: open } = await db
        .from("attempts")
        .select("*")
        .in("status", ["in_progress", "paused"])
        .gte("local_date", yesterday)
        .order("updated_at", { ascending: false })
        .limit(1);
      if (stopped) return;
      const late: Attempt | undefined = open?.[0];
      const fresh =
        late && Date.now() - Date.parse(late.updated_at) < limit * 1000;
      if (
        late &&
        (late.makeup_for
          ? late.local_date === date || fresh
          : late.local_date === yesterday &&
            fresh &&
            elapsed(late, Date.now()) < limit)
      ) {
        row = late;
        tick();
        interval = window.setInterval(tick, 1000);
        return;
      }
      const { data, error } = await db.rpc("get_today", { p_local_date: date });
      if (stopped) return;
      if (error) {
        setMessage("Couldn’t load today’s challenge. Reload to try again.");
        return;
      }
      if (!data?.id) {
        setMessage("Cycle complete!");
        return;
      }
      row = data;
      tick();
      interval = window.setInterval(tick, 1000);
    }
    void load();
    document.addEventListener("visibilitychange", flush);
    return () => {
      stopped = true;
      window.clearInterval(interval);
      window.clearTimeout(debounce);
      document.removeEventListener("visibilitychange", flush);
    };
  }, []);
  return { view, message };
}
