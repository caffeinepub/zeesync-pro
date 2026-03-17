import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import type { Booking } from "../data/seedData";

interface Props {
  bookingId: string;
  bookings: Booking[];
  onClose: () => void;
  onSubmit: () => void;
}

export function ReviewModal({ bookingId, bookings, onClose, onSubmit }: Props) {
  const booking = bookings.find((b) => b.id === bookingId);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }
    toast.success("Review submitted! Thank you.");
    onSubmit();
  };

  if (!booking) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ maxWidth: 430, margin: "0 auto" }}
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/50"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative bg-white rounded-t-3xl w-full p-6 pb-8">
        <div className="w-12 h-1 bg-border rounded-full mx-auto mb-6" />
        <h2 className="font-display text-xl font-bold text-navy text-center mb-1">
          Rate Your Experience
        </h2>
        <p className="text-sm text-muted-foreground text-center mb-6">
          {booking.workerName} • {booking.workerCategory}
        </p>

        <div className="flex justify-center gap-3 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              type="button"
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHovered(star)}
              onMouseLeave={() => setHovered(0)}
              className="text-4xl transition-transform hover:scale-110"
            >
              <span
                className={
                  star <= (hovered || rating) ? "text-star" : "text-muted"
                }
              >
                ★
              </span>
            </button>
          ))}
        </div>

        <Textarea
          placeholder="Share your experience (optional)..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="mb-4 min-h-[80px]"
        />

        <Button
          onClick={handleSubmit}
          className="w-full bg-blue-brand text-white hover:opacity-90"
          size="lg"
        >
          Submit Review
        </Button>
        <button
          type="button"
          onClick={onClose}
          className="w-full text-sm text-muted-foreground text-center mt-3"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
