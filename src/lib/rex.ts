export const rex = {
  streak: (days: number) =>
    days === 0
      ? "Fresh start! Let’s get one on the board."
      : [3, 7, 14, 30].includes(days)
        ? `🔥 ${days}-DAY STREAK! Milestone unlocked!`
        : `${days}-day streak! Keep it rolling.`,
  kickoff: (day: number | null) => `Day ${day}, LET’S GO! 🔥`,
  constraints: (limits: string[]) =>
    `Game plan for today — ${limits.join(" ")}`,
  nudge: (seconds: number) =>
    seconds >= 6900
      ? "Five minutes left! Stop testing and save."
      : seconds >= 6000
        ? "Stop adding features. Let’s see how it works!"
        : seconds >= 5400 && seconds < 5460
          ? "30 minutes left! You’re cooking."
          : "",
  finish: (expired: boolean) =>
    expired
      ? "Time’s up! Ship it. Done beats perfect."
      : "You shipped it! That’s a wrap. 🙌",
};
