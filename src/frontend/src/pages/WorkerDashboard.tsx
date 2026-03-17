import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { type Booking, WORKERS } from "../data/seedData";

const WORKER_ID = "w1"; // Demo worker

interface Props {
  jobRequests: Booking[];
  onAccept: (id: string) => void;
  onReject: (id: string) => void;
  onLogout: () => void;
}

export function WorkerDashboard({
  jobRequests,
  onAccept,
  onReject,
  onLogout,
}: Props) {
  const worker = WORKERS.find((w) => w.id === WORKER_ID)!;
  const [isAvailable, setIsAvailable] = useState(worker.isAvailable);

  const pending = jobRequests.filter((j) => j.status === "pending");
  const accepted = jobRequests.filter((j) => j.status === "accepted");

  return (
    <div className="mobile-shell bg-muted" style={{ paddingBottom: "2rem" }}>
      {/* Header */}
      <div className="bg-[oklch(0.15_0.06_258)] text-white px-4 pt-12 pb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center text-2xl">
              {worker.avatar}
            </div>
            <div>
              <h1 className="font-display text-lg font-bold">{worker.name}</h1>
              <p className="text-white/70 text-sm">
                {worker.category} Specialist
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="text-white/60 text-xs"
          >
            Logout
          </button>
        </div>

        {/* Availability Toggle */}
        <div className="bg-white/10 rounded-2xl p-3 flex items-center justify-between">
          <div>
            <p className="font-medium text-sm">Availability</p>
            <p className="text-white/60 text-xs">
              {isAvailable
                ? "You are visible to customers"
                : "You are hidden from search"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs ${isAvailable ? "text-teal" : "text-white/50"}`}
            >
              {isAvailable ? "Online" : "Offline"}
            </span>
            <Switch checked={isAvailable} onCheckedChange={setIsAvailable} />
          </div>
        </div>
      </div>

      <div className="px-4 py-4 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Jobs Done", value: worker.completedJobs, icon: "✅" },
            { label: "Avg Rating", value: worker.rating, icon: "★" },
            {
              label: "Earnings",
              value: `${(worker.earnings / 1000).toFixed(0)}K`,
              icon: "💰",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-2xl p-4 shadow-card text-center"
            >
              <p className="text-2xl mb-1">{s.icon}</p>
              <p className="font-display text-lg font-bold text-blue-brand">
                {s.value}
              </p>
              <p className="text-[11px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Premium Banner */}
        {!worker.isPremium && (
          <div className="bg-gradient-to-r from-[oklch(0.78_0.18_85)] to-[oklch(0.70_0.18_75)] rounded-2xl p-4 text-white">
            <p className="font-semibold text-sm">✨ Go Premium</p>
            <p className="text-xs text-white/80 mt-1">
              Get listed at top, more job requests &amp; priority support.
            </p>
            <button
              type="button"
              className="mt-2 px-3 py-1 bg-white/20 rounded-full text-xs font-medium"
            >
              Subscribe Now
            </button>
          </div>
        )}
        {worker.isPremium && (
          <div className="bg-gradient-to-r from-[oklch(0.78_0.18_85)] to-[oklch(0.70_0.18_75)] rounded-2xl p-4 text-white flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm">👑 Premium Member</p>
              <p className="text-xs text-white/80">
                You have top listing visibility
              </p>
            </div>
            <span className="text-2xl">✨</span>
          </div>
        )}

        {/* Pending Requests */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-bold text-navy">Job Requests</h2>
            {pending.length > 0 && (
              <Badge className="bg-orange-100 text-orange-700 border-orange-200">
                {pending.length} new
              </Badge>
            )}
          </div>
          <div className="space-y-3">
            {jobRequests.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p className="text-3xl mb-2">📢</p>
                <p className="text-sm">No job requests yet.</p>
              </div>
            )}
            {jobRequests.map((job) => (
              <div
                key={job.id}
                className="bg-white rounded-2xl p-4 shadow-card"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      {job.isUrgent && (
                        <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-[10px]">
                          🚨 Urgent
                        </Badge>
                      )}
                      <Badge
                        className={
                          job.status === "pending"
                            ? "bg-yellow-100 text-yellow-800 border-yellow-200 text-xs"
                            : job.status === "accepted"
                              ? "bg-teal/10 text-teal border-teal/20 text-xs"
                              : "bg-red-100 text-red-700 border-red-200 text-xs"
                        }
                      >
                        {job.status === "pending"
                          ? "Pending"
                          : job.status === "accepted"
                            ? "Accepted"
                            : "Rejected"}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-navy mt-1">
                      {job.description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      {job.scheduledAt}
                    </p>
                    <p className="text-sm font-semibold text-blue-brand">
                      PKR {job.budget.toLocaleString()}
                    </p>
                  </div>
                  {job.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onReject(job.id)}
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        Reject
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onAccept(job.id)}
                        className="bg-teal text-white hover:opacity-90"
                      >
                        Accept
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent completed */}
        {accepted.length > 0 && (
          <div>
            <h2 className="font-display font-bold text-navy mb-3">
              Accepted Jobs
            </h2>
            <div className="space-y-2">
              {accepted.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-xl p-3 shadow-card flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-navy">
                      {job.description.slice(0, 40)}...
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {job.scheduledAt}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-teal">
                    PKR {job.budget.toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="text-center text-[10px] text-muted-foreground pb-6 pt-4">
        Developed by <span className="font-medium">Mr Zeeshan Nisar</span>
      </div>
    </div>
  );
}
