import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { BottomNav } from "../components/BottomNav";
import type { Booking } from "../data/seedData";
import { ReviewModal } from "./ReviewModal";

interface Props {
  bookings: Booking[];
  onBack: () => void;
  onOpenChat: (bookingId: string) => void;
  onMarkReview: (id: string) => void;
}

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
  accepted: "bg-teal/10 text-teal border-teal/20",
  in_progress: "bg-blue-brand/10 text-blue-brand border-blue-brand/20",
  completed: "bg-green-100 text-green-700 border-green-200",
  rejected: "bg-red-100 text-red-700 border-red-200",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Pending",
  accepted: "Accepted",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
};

export function CustomerBookings({
  bookings,
  onBack,
  onOpenChat,
  onMarkReview,
}: Props) {
  const [reviewBookingId, setReviewBookingId] = useState<string | null>(null);

  const active = bookings.filter((b) =>
    ["pending", "accepted", "in_progress"].includes(b.status),
  );
  const completed = bookings.filter(
    (b) => b.status === "completed" || b.status === "rejected",
  );

  return (
    <div className="mobile-shell bottom-nav-safe bg-muted">
      {/* Header */}
      <div className="bg-[oklch(0.15_0.06_258)] text-white px-4 pt-12 pb-6">
        <h1 className="font-display text-xl font-bold">My Bookings</h1>
        <p className="text-white/70 text-sm mt-1">
          {bookings.length} total jobs
        </p>
      </div>

      <div className="px-4 py-4">
        <Tabs defaultValue="active">
          <TabsList className="w-full mb-4">
            <TabsTrigger value="active" className="flex-1">
              Active ({active.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex-1">
              Completed ({completed.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active" className="space-y-3 mt-0">
            {active.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-4xl mb-3">📝</p>
                <p>No active bookings.</p>
              </div>
            )}
            {active.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                onChat={() => onOpenChat(b.id)}
              />
            ))}
          </TabsContent>

          <TabsContent value="completed" className="space-y-3 mt-0">
            {completed.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                <p className="text-4xl mb-3">✅</p>
                <p>No completed jobs yet.</p>
              </div>
            )}
            {completed.map((b) => (
              <BookingCard
                key={b.id}
                booking={b}
                onLeaveReview={
                  !b.reviewLeft && b.status === "completed"
                    ? () => setReviewBookingId(b.id)
                    : undefined
                }
              />
            ))}
          </TabsContent>
        </Tabs>
      </div>

      {reviewBookingId && (
        <ReviewModal
          bookingId={reviewBookingId}
          bookings={bookings}
          onClose={() => setReviewBookingId(null)}
          onSubmit={() => {
            onMarkReview(reviewBookingId);
            setReviewBookingId(null);
          }}
        />
      )}

      <BottomNav
        active="bookings"
        onHome={onBack}
        onBookings={() => {}}
        onProfile={() => {}}
      />
      <div className="text-center text-[10px] text-muted-foreground pt-2 pb-20">
        Developed by <span className="font-medium">Mr Zeeshan Nisar</span>
      </div>
    </div>
  );
}

function BookingCard({
  booking,
  onChat,
  onLeaveReview,
}: { booking: Booking; onChat?: () => void; onLeaveReview?: () => void }) {
  return (
    <div className="bg-white rounded-2xl p-4 shadow-card">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-semibold text-navy">{booking.workerName}</p>
          <p className="text-sm text-muted-foreground">
            {booking.workerCategory}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Badge className={`${STATUS_BADGE[booking.status]} text-xs`}>
            {STATUS_LABEL[booking.status]}
          </Badge>
          {booking.isUrgent && (
            <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-[10px]">
              Urgent
            </Badge>
          )}
        </div>
      </div>
      <p className="text-sm text-muted-foreground line-clamp-2">
        {booking.description}
      </p>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border">
        <div>
          <p className="text-xs text-muted-foreground">{booking.scheduledAt}</p>
          <p className="text-sm font-semibold text-blue-brand">
            PKR {booking.budget.toLocaleString()}
          </p>
        </div>
        <div className="flex gap-2">
          {onChat && (
            <button
              type="button"
              onClick={onChat}
              className="px-3 py-1.5 rounded-full bg-blue-brand/10 text-blue-brand text-xs font-medium"
            >
              💬 Chat
            </button>
          )}
          {onLeaveReview && (
            <button
              type="button"
              onClick={onLeaveReview}
              className="px-3 py-1.5 rounded-full bg-[oklch(0.78_0.18_85)]/10 text-[oklch(0.60_0.18_85)] text-xs font-medium"
            >
              ★ Rate
            </button>
          )}
          {booking.reviewLeft && (
            <span className="px-3 py-1.5 text-xs text-muted-foreground">
              ✅ Rated
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
