import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { REVIEWS, WORKERS } from "../data/seedData";

interface Props {
  workerId: string;
  onBack: () => void;
  onRequestService: (id: string) => void;
}

export function WorkerProfilePage({
  workerId,
  onBack,
  onRequestService,
}: Props) {
  const worker = WORKERS.find((w) => w.id === workerId);
  const reviews = REVIEWS.filter((r) => r.workerId === workerId);

  if (!worker) return null;

  return (
    <div className="mobile-shell bg-muted">
      <div className="bg-[oklch(0.15_0.06_258)] text-white px-4 pt-12 pb-20">
        <button
          type="button"
          onClick={onBack}
          className="text-white/70 text-sm mb-4 flex items-center gap-1"
        >
          ← Back
        </button>
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-3xl">
            {worker.avatar}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-bold">{worker.name}</h1>
              {worker.isPremium && (
                <Badge className="bg-[oklch(0.78_0.18_85)] text-white border-0 text-xs">
                  Premium
                </Badge>
              )}
            </div>
            <p className="text-white/70 text-sm">
              {worker.category} Specialist
            </p>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex items-center gap-1">
                <span className="text-[oklch(0.78_0.18_85)]">★</span>
                <span className="font-semibold">{worker.rating}</span>
                <span className="text-white/60 text-sm">
                  ({worker.reviewCount})
                </span>
              </div>
              <span className="text-white/40">|</span>
              <span className="text-white/70 text-sm">
                {worker.experienceYears} yrs exp
              </span>
              <span className="text-white/40">|</span>
              <span className="text-white/70 text-sm">{worker.distance}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-10 pb-6 space-y-4">
        <div className="bg-white rounded-2xl p-4 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <Badge
              className={
                worker.isAvailable
                  ? "bg-teal/10 text-teal border-teal/20"
                  : "bg-muted text-muted-foreground border-0"
              }
            >
              {worker.isAvailable ? "⚫ Available Now" : "⚫ Busy"}
            </Badge>
            <div className="flex gap-2">
              <a
                href={`tel:${worker.phone}`}
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-blue-brand/10 text-blue-brand text-sm font-medium"
              >
                📞 Call
              </a>
              <a
                href={`https://wa.me/${worker.phone.replace("+", "")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-teal/10 text-teal text-sm font-medium"
              >
                💬 WhatsApp
              </a>
            </div>
          </div>
          <Button
            onClick={() => onRequestService(workerId)}
            className="w-full bg-blue-brand text-white hover:opacity-90"
            size="lg"
            disabled={!worker.isAvailable}
          >
            {worker.isAvailable ? "Request Service" : "Currently Unavailable"}
          </Button>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-card">
          <h2 className="font-display font-semibold text-navy mb-2">About</h2>
          <p className="text-sm text-muted-foreground">{worker.bio}</p>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-card">
          <h2 className="font-display font-semibold text-navy mb-3">Skills</h2>
          <div className="flex flex-wrap gap-2">
            {worker.skills.map((s) => (
              <Badge key={s} variant="secondary" className="text-xs">
                {s}
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Jobs Done", value: worker.completedJobs },
            { label: "Rating", value: worker.rating },
            { label: "Reviews", value: worker.reviewCount },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-2xl p-4 shadow-card text-center"
            >
              <p className="font-display text-xl font-bold text-blue-brand">
                {s.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-card">
          <h2 className="font-display font-semibold text-navy mb-3">
            Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">
              No reviews yet.
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="border-b border-border pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-sm text-navy">
                      {r.customerName}
                    </p>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={
                            star <= r.rating
                              ? "text-star text-xs"
                              : "text-muted text-xs"
                          }
                        >
                          ★
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {r.comment}
                  </p>
                  <p className="text-[10px] text-muted-foreground/60 mt-1">
                    {r.date}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="text-center text-[10px] text-muted-foreground pb-6">
        Developed by <span className="font-medium">Mr Zeeshan Nisar</span>
      </div>
    </div>
  );
}
