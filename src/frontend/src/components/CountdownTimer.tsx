import { Clock } from "lucide-react";
import { useEffect, useState } from "react";
import {
  getCountdownToDeadline,
  getCurrentSyncStatus,
} from "../utils/timeUtils";

export function CountdownTimer() {
  const [countdown, setCountdown] = useState(getCountdownToDeadline());
  const [status, setStatus] = useState(getCurrentSyncStatus());

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(getCountdownToDeadline());
      setStatus(getCurrentSyncStatus());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const now = new Date();
  const totalMinutes = now.getHours() * 60 + now.getMinutes();
  const isWarning = totalMinutes >= 15 * 60 + 30; // after 3:30 PM
  const isFinal = totalMinutes >= 15 * 60 + 50; // after 3:50 PM
  const isPassed = countdown.passed;

  let colorClass = "text-green-600";
  let bgClass = "bg-green-50 border-green-200";
  let label = "Time to Sync";

  if (isPassed) {
    colorClass = "text-red-600";
    bgClass = "bg-red-50 border-red-200";
    label = status === "late" ? "Late Window" : "Deadline Passed!";
  } else if (isFinal) {
    colorClass = "text-red-500";
    bgClass = "bg-red-50 border-red-200";
    label = "⚠️ Final Warning!";
  } else if (isWarning) {
    colorClass = "text-yellow-600";
    bgClass = "bg-yellow-50 border-yellow-200";
    label = "Reminder: Sync Soon";
  }

  const urgentPulse = isFinal || isPassed;

  return (
    <div
      className={`rounded-xl border-2 p-4 ${bgClass} ${urgentPulse ? "countdown-urgent" : ""}`}
    >
      <div className="flex items-center gap-2 mb-1">
        <Clock className={`w-4 h-4 ${colorClass}`} />
        <span
          className={`text-xs font-semibold uppercase tracking-wider ${colorClass}`}
        >
          {label}
        </span>
      </div>
      {!isPassed ? (
        <div
          className={`font-display text-3xl font-bold tabular-nums tracking-tight ${colorClass}`}
        >
          {String(countdown.hours).padStart(2, "0")}:
          {String(countdown.minutes).padStart(2, "0")}:
          {String(countdown.seconds).padStart(2, "0")}
        </div>
      ) : (
        <div className={`font-display text-2xl font-bold ${colorClass}`}>
          {status === "late"
            ? "Late Syncing Window (until 5 PM)"
            : "Deadline has passed — Reason required"}
        </div>
      )}
      <p className="text-xs text-muted-foreground mt-1">
        Deadline: 4:00 PM daily
      </p>
    </div>
  );
}
