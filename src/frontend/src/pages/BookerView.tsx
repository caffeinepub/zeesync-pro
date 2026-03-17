import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  Bell,
  CheckCircle2,
  Clock,
  Flame,
  LogOut,
  RefreshCw,
  TrendingUp,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CountdownTimer } from "../components/CountdownTimer";
import { StatusBadge } from "../components/StatusBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useMyRecords, useMyStats, useSubmitSync } from "../hooks/useQueries";
import {
  formatDate,
  formatTime,
  getCurrentSyncStatus,
  getTodayString,
  isAfter5PM,
  scheduleNotifications,
} from "../utils/timeUtils";

interface BookerViewProps {
  bookerName: string;
}

function ApprovalStatusBadge({
  status,
  note,
}: { status: string; note?: string }) {
  if (status === "approved") {
    return (
      <motion.span
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={{
          background: "oklch(0.48 0.18 145 / 0.15)",
          color: "oklch(0.35 0.15 145)",
        }}
      >
        ✅ Approved
      </motion.span>
    );
  }
  if (status === "rejected") {
    return (
      <motion.span
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={{
          background: "oklch(0.50 0.22 25 / 0.15)",
          color: "oklch(0.45 0.18 25)",
        }}
        title={note}
      >
        ❌ Rejected
      </motion.span>
    );
  }
  return (
    <motion.span
      animate={{ opacity: [1, 0.5, 1] }}
      transition={{ duration: 1.8, repeat: Number.POSITIVE_INFINITY }}
      className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
      style={{
        background: "oklch(0.65 0.18 65 / 0.15)",
        color: "oklch(0.50 0.15 65)",
      }}
    >
      ⏳ Pending
    </motion.span>
  );
}

export function BookerView({ bookerName }: BookerViewProps) {
  const { clear } = useInternetIdentity();
  const { data: records = [], refetch: refetchRecords } = useMyRecords();
  const { data: stats, refetch: refetchStats } = useMyStats();
  const submitMutation = useSubmitSync();

  const [reason, setReason] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showConfetti, setShowConfetti] = useState(false);

  const afterDeadline = isAfter5PM();
  const previewStatus = getCurrentSyncStatus();
  const todayRecords = records.filter((r) => r.date === getTodayString());
  const alreadySentToday = todayRecords.length > 0;

  const todayRecord = todayRecords[0];
  const todayApproval = todayRecord?.approvalStatus;
  const todayApprovalNote = todayRecord?.approvalNote;
  const showApprovalBanner =
    todayRecord &&
    (todayRecord.status === "late" || todayRecord.status === "missed");

  useEffect(() => {
    scheduleNotifications();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const checkReminder = setInterval(() => {
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      const s = now.getSeconds();
      if (s === 0 && m === 30 && h === 15 && !alreadySentToday) {
        toast.warning(
          "⏰ 3:30 PM — Bill sync karne ka waqt! 30 minute baqi hain.",
          { duration: 10000 },
        );
      }
      if (s === 0 && m === 50 && h === 15 && !alreadySentToday) {
        toast.error(
          "🚨 3:50 PM — Sirf 10 minute baqi! Abhi bill sync karein!",
          { duration: 15000 },
        );
      }
    }, 1000);
    return () => clearInterval(checkReminder);
  }, [alreadySentToday]);

  const handleMarkBillSent = async () => {
    if (afterDeadline && !reason.trim()) {
      toast.error("5:00 PM ke baad wajah likhna zaruri hai");
      return;
    }

    const now = new Date();
    const autoRef = `BILL-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;

    try {
      const record = await submitMutation.mutateAsync({
        orderNo: autoRef,
        shopName: "—",
        amount: 0,
        reason: reason.trim() || null,
        gpsLat: null,
        gpsLng: null,
      });

      if (record.status === "onTime") {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
        toast.success(
          `✅ ${bookerName} — Bill waqt par sync ho gaya! Shukriya! 🎉`,
        );
      } else if (record.status === "late") {
        toast.warning(
          `⚠️ ${bookerName} — Bill late sync hua. Manager ki approval ka intezaar karein`,
        );
      } else {
        toast.error(
          `❌ ${bookerName} — Bill Missed status ke sath record ho gaya`,
        );
      }

      setReason("");
    } catch (err: any) {
      toast.error(err.message ?? "Sync fail ho gaya");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        className="bg-navy text-white px-4 py-4 sticky top-0 z-40 shadow-lg"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.12 0.07 258), oklch(0.20 0.06 255))",
        }}
      >
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: "oklch(0.72 0.18 200)" }}
            >
              <Zap
                className="w-5 h-5"
                style={{ color: "oklch(0.12 0.07 258)" }}
              />
            </div>
            <div>
              <h1 className="font-display text-base font-bold leading-tight">
                ZeeSync Pro
              </h1>
              <p className="text-xs" style={{ color: "oklch(0.72 0.18 200)" }}>
                {bookerName}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p
                className="text-xs font-mono font-bold"
                style={{ color: "oklch(0.72 0.18 200)" }}
              >
                {formatTime(currentTime)}
              </p>
              <p className="text-xs opacity-60">
                {formatDate(currentTime).split(",")[0]}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              data-ocid="nav.logout.button"
              onClick={() => clear()}
              className="w-8 h-8 rounded-lg hover:bg-white/10"
            >
              <LogOut className="w-4 h-4 text-white" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 pb-10 pt-5 space-y-4">
        {/* Confetti */}
        <AnimatePresence>
          {showConfetti && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
            >
              <div className="text-6xl confetti-burst">🎉</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Countdown Timer */}
        <CountdownTimer />

        {/* Approval Status Banner */}
        <AnimatePresence>
          {showApprovalBanner && todayApproval === "pending" && (
            <motion.div
              key="approval-pending"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="rounded-xl px-4 py-3 flex items-center gap-3"
              style={{
                background: "oklch(0.65 0.18 65 / 0.1)",
                border: "1.5px solid oklch(0.65 0.18 65 / 0.35)",
              }}
              data-ocid="booker.approval_pending.card"
            >
              <motion.span
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                className="text-xl"
              >
                ⏳
              </motion.span>
              <p
                className="text-sm font-medium"
                style={{ color: "oklch(0.45 0.14 60)" }}
              >
                Aap ka aaj ka bill Manager ki approval ka intezaar kar raha hai.
              </p>
            </motion.div>
          )}
          {showApprovalBanner && todayApproval === "approved" && (
            <motion.div
              key="approval-approved"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-xl px-4 py-3 flex items-center gap-3"
              style={{
                background: "oklch(0.48 0.18 145 / 0.1)",
                border: "1.5px solid oklch(0.48 0.18 145 / 0.3)",
              }}
              data-ocid="booker.approval_approved.card"
            >
              <span className="text-xl">✅</span>
              <p
                className="text-sm font-medium"
                style={{ color: "oklch(0.35 0.14 145)" }}
              >
                Manager ne aap ka bill approve kar diya! Shukriya. 🎉
              </p>
            </motion.div>
          )}
          {showApprovalBanner && todayApproval === "rejected" && (
            <motion.div
              key="approval-rejected"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-xl px-4 py-3 flex items-center gap-3"
              style={{
                background: "oklch(0.50 0.22 25 / 0.1)",
                border: "1.5px solid oklch(0.50 0.22 25 / 0.3)",
              }}
              data-ocid="booker.approval_rejected.card"
            >
              <span className="text-xl">❌</span>
              <p
                className="text-sm font-medium"
                style={{ color: "oklch(0.40 0.18 25)" }}
              >
                Manager ne reject kiya.
                {todayApprovalNote ? ` "${todayApprovalNote}"` : ""}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reminder Notice */}
        {!alreadySentToday && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl px-4 py-3 flex items-center gap-3"
            style={{
              background: "oklch(0.60 0.18 65 / 0.1)",
              border: "1px solid oklch(0.60 0.18 65 / 0.25)",
            }}
          >
            <Bell
              className="w-5 h-5 shrink-0"
              style={{ color: "oklch(0.55 0.18 65)" }}
            />
            <p className="text-sm" style={{ color: "oklch(0.40 0.10 65)" }}>
              Aaj ka bill abhi tak sync nahi hua. Billing software mein bill
              bhejne ke baad neeche confirm karein.
            </p>
          </motion.div>
        )}

        {/* Stats Card */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card data-ocid="stats.card" className="shadow-card">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="font-display text-base flex items-center gap-2">
                  <TrendingUp
                    className="w-4 h-4"
                    style={{ color: "oklch(0.72 0.18 200)" }}
                  />
                  🏆 Meri Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="grid grid-cols-4 gap-3">
                  <div className="text-center">
                    <p
                      className="font-display text-2xl font-bold"
                      style={{ color: "oklch(0.28 0.09 255)" }}
                    >
                      {stats.performancePct.toFixed(0)}%
                    </p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                  <div className="text-center">
                    <p
                      className="font-display text-2xl font-bold"
                      style={{ color: "oklch(0.48 0.18 145)" }}
                    >
                      {stats.onTime.toString()}
                    </p>
                    <p className="text-xs text-muted-foreground">On Time</p>
                  </div>
                  <div className="text-center">
                    <p
                      className="font-display text-2xl font-bold"
                      style={{ color: "oklch(0.60 0.18 65)" }}
                    >
                      {stats.late.toString()}
                    </p>
                    <p className="text-xs text-muted-foreground">Late</p>
                  </div>
                  <div className="text-center">
                    <p
                      className="font-display text-2xl font-bold"
                      style={{ color: "oklch(0.50 0.22 25)" }}
                    >
                      {stats.missed.toString()}
                    </p>
                    <p className="text-xs text-muted-foreground">Missed</p>
                  </div>
                </div>
                {Number(stats.currentStreak) > 0 && (
                  <div
                    className="mt-3 flex items-center gap-2 rounded-lg px-3 py-2"
                    style={{
                      background: "oklch(0.70 0.18 65 / 0.1)",
                      border: "1px solid oklch(0.70 0.18 65 / 0.2)",
                    }}
                  >
                    <Flame
                      className="w-4 h-4"
                      style={{ color: "oklch(0.70 0.18 65)" }}
                    />
                    <span
                      className="text-sm font-semibold"
                      style={{ color: "oklch(0.50 0.14 65)" }}
                    >
                      {stats.currentStreak.toString()}-din On-Time Streak! 🔥
                    </span>
                  </div>
                )}
                {Number(stats.pendingApprovals) > 0 && (
                  <motion.div
                    animate={{ opacity: [1, 0.6, 1] }}
                    transition={{
                      duration: 1.8,
                      repeat: Number.POSITIVE_INFINITY,
                    }}
                    className="mt-2 flex items-center gap-2 rounded-lg px-3 py-2"
                    style={{
                      background: "oklch(0.65 0.18 65 / 0.1)",
                      border: "1px solid oklch(0.65 0.18 65 / 0.2)",
                    }}
                  >
                    <span className="text-sm">⏳</span>
                    <span
                      className="text-sm font-medium"
                      style={{ color: "oklch(0.45 0.14 60)" }}
                    >
                      {stats.pendingApprovals.toString()} record
                      {Number(stats.pendingApprovals) > 1 ? "s" : ""} approval
                      ka intezaar kar raha hai
                    </span>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Bill Sent Confirmation */}
        <Card className="shadow-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="font-display text-base flex items-center gap-2">
              <CheckCircle2
                className="w-4 h-4"
                style={{ color: "oklch(0.72 0.18 200)" }}
              />
              Bill Sync Confirm Karein
              <span className="ml-auto">
                <StatusBadge status={previewStatus} size="sm" />
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-3">
            {alreadySentToday ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-6"
              >
                <CheckCircle2
                  className="w-12 h-12 mx-auto mb-3"
                  style={{ color: "oklch(0.48 0.18 145)" }}
                />
                <p
                  className="font-semibold text-base"
                  style={{ color: "oklch(0.48 0.18 145)" }}
                >
                  {bookerName} — Aaj ka bill sync ho gaya! ✅
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {todayRecords[0]?.syncTime
                    ? `Waqt: ${new Date(Number(todayRecords[0].syncTime) / 1_000_000).toLocaleTimeString("en-PK", { hour: "2-digit", minute: "2-digit" })}`
                    : ""}
                </p>
                <div className="mt-3">
                  <StatusBadge status={todayRecords[0]?.status} size="sm" />
                </div>
              </motion.div>
            ) : (
              <>
                <div
                  className="rounded-xl p-4 text-center"
                  style={{ background: "oklch(0.96 0.01 240)" }}
                >
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Jab aap apne billing software mein bill bhej dein,
                    <br />
                    <strong>neeche button dabayein</strong> taake waqt record
                    ho.
                  </p>
                </div>

                {afterDeadline && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                  >
                    <Label
                      htmlFor="reason"
                      className="text-xs font-semibold mb-1 block"
                    >
                      Takheer ki wajah (5 PM ke baad lazim) *
                    </Label>
                    <Textarea
                      id="reason"
                      data-ocid="sync.reason.textarea"
                      placeholder="Bill sync mein takheer ki wajah likhein..."
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="resize-none"
                      rows={3}
                    />
                  </motion.div>
                )}

                <Button
                  data-ocid="sync.submit_button"
                  onClick={handleMarkBillSent}
                  disabled={submitMutation.isPending}
                  className="w-full h-14 text-base font-semibold rounded-xl"
                  style={{ background: "oklch(0.28 0.09 255)", color: "white" }}
                >
                  {submitMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Record ho raha hai...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5" />
                      Bill Bhej Diya ✓
                    </span>
                  )}
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        {/* Today's History */}
        <Card className="shadow-card">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="font-display text-base flex items-center gap-2 justify-between">
              <span className="flex items-center gap-2">
                <Clock
                  className="w-4 h-4"
                  style={{ color: "oklch(0.72 0.18 200)" }}
                />
                📋 Aaj ki History
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="w-7 h-7"
                onClick={() => {
                  refetchRecords();
                  refetchStats();
                }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-2 pb-4">
            {todayRecords.length === 0 ? (
              <div data-ocid="records.empty_state" className="text-center py-8">
                <Clock className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm text-muted-foreground">
                  Aaj koi sync nahi hua
                </p>
              </div>
            ) : (
              <div data-ocid="records.table" className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Waqt</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Approval</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {todayRecords.map((record, idx) => (
                      <TableRow
                        key={record.id.toString()}
                        data-ocid={`records.row.${idx + 1}`}
                      >
                        <TableCell className="text-xs font-mono">
                          {record.syncTime
                            ? new Date(
                                Number(record.syncTime) / 1_000_000,
                              ).toLocaleTimeString("en-PK", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : "—"}
                        </TableCell>
                        <TableCell>
                          <StatusBadge status={record.status} size="sm" />
                        </TableCell>
                        <TableCell>
                          <ApprovalStatusBadge
                            status={record.approvalStatus}
                            note={record.approvalNote}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Previous Records */}
        {records.filter((r) => r.date !== getTodayString()).length > 0 && (
          <Card className="shadow-card">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="font-display text-sm">
                Purani History 📅
              </CardTitle>
            </CardHeader>
            <CardContent className="px-2 pb-4">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Taarikh</TableHead>
                      <TableHead className="text-xs">Waqt</TableHead>
                      <TableHead className="text-xs">Status</TableHead>
                      <TableHead className="text-xs">Approval</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {records
                      .filter((r) => r.date !== getTodayString())
                      .slice(0, 20)
                      .map((record, idx) => (
                        <TableRow
                          key={record.id.toString()}
                          data-ocid={`records.item.${idx + 1}`}
                        >
                          <TableCell className="text-xs">
                            {record.date}
                          </TableCell>
                          <TableCell className="text-xs font-mono">
                            {record.syncTime
                              ? new Date(
                                  Number(record.syncTime) / 1_000_000,
                                ).toLocaleTimeString("en-PK", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })
                              : "—"}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={record.status} size="sm" />
                          </TableCell>
                          <TableCell>
                            <ApprovalStatusBadge
                              status={record.approvalStatus}
                              note={record.approvalNote}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="text-center py-5 border-t">
        <p className="text-xs text-muted-foreground">
          Created by Mr Zeeshan Nisar 👨‍💼
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
