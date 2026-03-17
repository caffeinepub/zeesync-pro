export type SyncStatus = "onTime" | "late" | "missed";

export function getCurrentSyncStatus(): SyncStatus {
  const now = new Date();
  const hours = now.getHours();
  const minutes = now.getMinutes();
  const totalMinutes = hours * 60 + minutes;
  const deadline = 16 * 60; // 4:00 PM = 960 mins
  const lateEnd = 17 * 60; // 5:00 PM = 1020 mins

  if (totalMinutes < deadline) return "onTime";
  if (totalMinutes < lateEnd) return "late";
  return "missed";
}

export function isAfter5PM(): boolean {
  const now = new Date();
  return now.getHours() >= 17;
}

export function formatTime(date: Date): string {
  return date.toLocaleTimeString("en-PK", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-PK", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function getCountdownToDeadline(): {
  hours: number;
  minutes: number;
  seconds: number;
  passed: boolean;
} {
  const now = new Date();
  const deadline = new Date();
  deadline.setHours(16, 0, 0, 0);

  const diff = deadline.getTime() - now.getTime();
  if (diff <= 0) {
    return { hours: 0, minutes: 0, seconds: 0, passed: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { hours, minutes, seconds, passed: false };
}

export function scheduleNotifications(): void {
  if (!("Notification" in window)) return;

  Notification.requestPermission().then((permission) => {
    if (permission !== "granted") return;

    const now = new Date();
    const today = new Date();

    const at330 = new Date(today);
    at330.setHours(15, 30, 0, 0);
    const at350 = new Date(today);
    at350.setHours(15, 50, 0, 0);

    const ms330 = at330.getTime() - now.getTime();
    const ms350 = at350.getTime() - now.getTime();

    if (ms330 > 0) {
      setTimeout(() => {
        new Notification("ZeeSync Reminder", {
          body: "Please sync your bills before 4:00 PM deadline!",
          icon: "/favicon.ico",
        });
      }, ms330);
    }

    if (ms350 > 0) {
      setTimeout(() => {
        new Notification("ZeeSync Final Warning", {
          body: "Only 10 minutes left to sync on time!",
          icon: "/favicon.ico",
        });
      }, ms350);
    }
  });
}
