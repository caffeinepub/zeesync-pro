import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";
import { type Booking, WORKERS } from "../data/seedData";

interface Props {
  workerId: string;
  onBack: () => void;
  onSubmit: (b: Booking) => void;
}

export function JobRequestForm({ workerId, onBack, onSubmit }: Props) {
  const worker = WORKERS.find((w) => w.id === workerId);
  const [description, setDescription] = useState("");
  const [budget, setBudget] = useState("");
  const [scheduleDate, setScheduleDate] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");
  const [isUrgent, setIsUrgent] = useState(false);

  const handleSubmit = () => {
    if (!description.trim()) {
      toast.error("Please describe the job");
      return;
    }
    if (!budget) {
      toast.error("Please enter your budget");
      return;
    }
    if (!scheduleDate || !scheduleTime) {
      toast.error("Please select date and time");
      return;
    }

    const budgetNum = Number.parseInt(budget);
    const finalBudget = isUrgent ? Math.round(budgetNum * 1.2) : budgetNum;

    const booking: Booking = {
      id: `b${Date.now()}`,
      workerId,
      workerName: worker?.name ?? "Worker",
      workerCategory: worker?.category ?? "Plumber",
      description,
      budget: finalBudget,
      status: "pending",
      isUrgent,
      scheduledAt: `${scheduleDate} at ${scheduleTime}`,
      createdAt: "Just now",
    };

    toast.success("Job request sent successfully!");
    onSubmit(booking);
  };

  if (!worker) return null;

  return (
    <div className="mobile-shell bg-background">
      {/* Header */}
      <div className="bg-[oklch(0.15_0.06_258)] text-white px-4 pt-12 pb-6">
        <button
          type="button"
          onClick={onBack}
          className="text-white/70 text-sm mb-4 flex items-center gap-1"
        >
          ← Back
        </button>
        <h1 className="font-display text-xl font-bold">Request Service</h1>
        <p className="text-white/70 text-sm mt-1">
          Sending to {worker.name} • {worker.category}
        </p>
      </div>

      <div className="px-4 py-6 space-y-5">
        {/* Description */}
        <div>
          <Label className="text-navy font-medium">Job Description *</Label>
          <Textarea
            placeholder="Describe the job in detail..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 min-h-[100px]"
          />
        </div>

        {/* Budget */}
        <div>
          <Label className="text-navy font-medium">Your Budget (PKR) *</Label>
          <Input
            type="number"
            placeholder="e.g. 2000"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="mt-1"
          />
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-navy font-medium">Date *</Label>
            <Input
              type="date"
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="mt-1"
            />
          </div>
          <div>
            <Label className="text-navy font-medium">Time *</Label>
            <Input
              type="time"
              value={scheduleTime}
              onChange={(e) => setScheduleTime(e.target.value)}
              className="mt-1"
            />
          </div>
        </div>

        {/* Urgent Toggle */}
        <div className="bg-orange-50 border border-orange-200 rounded-2xl p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-orange-800">🚨 Urgent Request</p>
              <p className="text-xs text-orange-600 mt-0.5">
                Worker responds within 30 min (+20% charge)
              </p>
            </div>
            <Switch checked={isUrgent} onCheckedChange={setIsUrgent} />
          </div>
          {isUrgent && budget && (
            <div className="mt-3 pt-3 border-t border-orange-200">
              <p className="text-sm text-orange-700">
                Original:{" "}
                <span className="line-through">
                  PKR {Number.parseInt(budget).toLocaleString()}
                </span>{" "}
                → Urgent:{" "}
                <span className="font-bold">
                  PKR{" "}
                  {Math.round(Number.parseInt(budget) * 1.2).toLocaleString()}
                </span>
              </p>
            </div>
          )}
        </div>

        {/* Image upload hint */}
        <div className="border-2 border-dashed border-border rounded-2xl p-6 text-center">
          <span className="text-3xl">📷</span>
          <p className="text-sm text-muted-foreground mt-2">
            Tap to add photos (optional)
          </p>
          <p className="text-xs text-muted-foreground">
            Helps worker understand the job better
          </p>
        </div>

        <Button
          onClick={handleSubmit}
          className="w-full bg-blue-brand text-white hover:opacity-90"
          size="lg"
        >
          Send Job Request
        </Button>
      </div>

      <div className="text-center text-[10px] text-muted-foreground pb-6">
        Developed by <span className="font-medium">Mr Zeeshan Nisar</span>
      </div>
    </div>
  );
}
