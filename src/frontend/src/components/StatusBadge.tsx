import type { SyncStatus } from "../utils/timeUtils";

interface StatusBadgeProps {
  status: SyncStatus | "onTime" | "late" | "missed";
  size?: "sm" | "md" | "lg";
}

export function StatusBadge({ status, size = "md" }: StatusBadgeProps) {
  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5 font-semibold",
  };

  const statusConfig = {
    onTime: {
      label: "On Time",
      className: "status-ontime",
      dot: "bg-green-500",
    },
    late: { label: "Late", className: "status-late", dot: "bg-yellow-500" },
    missed: { label: "Missed", className: "status-missed", dot: "bg-red-500" },
  };

  const config =
    statusConfig[status as keyof typeof statusConfig] ?? statusConfig.onTime;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${sizeClasses[size]} ${config.className}`}
    >
      <span className={`inline-block w-1.5 h-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
