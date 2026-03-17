import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertTriangle,
  BarChart2,
  Bell,
  CheckCircle2,
  Clock,
  Flame,
  LogOut,
  PlusCircle,
  RefreshCw,
  TrendingUp,
  Users,
  XCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { SyncRecord, SyncStatus } from "../backend.d";
import { StatusBadge } from "../components/StatusBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAdminStats,
  useAllRecords,
  useApproveRecord,
  useListBookers,
  usePendingApprovals,
  useRegisterBooker,
  useRejectRecord,
} from "../hooks/useQueries";
import { getTodayString } from "../utils/timeUtils";

function ApprovalBadge({ status }: { status: string }) {
  if (status === "approved") {
    return (
      <span
        className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={{
          background: "oklch(0.48 0.18 145 / 0.15)",
          color: "oklch(0.35 0.15 145)",
        }}
      >
        ✅ Approved
      </span>
    );
  }
  if (status === "rejected") {
    return (
      <span
        className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
        style={{
          background: "oklch(0.50 0.22 25 / 0.15)",
          color: "oklch(0.45 0.18 25)",
        }}
      >
        ❌ Rejected
      </span>
    );
  }
  return (
    <motion.span
      animate={{ opacity: [1, 0.6, 1] }}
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

function ActionDialog({
  open,
  onClose,
  onConfirm,
  action,
  isPending,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (note: string) => void;
  action: "approve" | "reject";
  isPending: boolean;
}) {
  const [note, setNote] = useState("");
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-ocid="admin.approval_action.dialog">
        <DialogHeader>
          <DialogTitle className="font-display">
            {action === "approve"
              ? "✅ Record Approve Karein"
              : "❌ Record Reject Karein"}
          </DialogTitle>
        </DialogHeader>
        <div className="py-2 space-y-3">
          <Label htmlFor="approval-note">Koi note likhein (ikhtiari)</Label>
          <Textarea
            id="approval-note"
            data-ocid="admin.approval_action.textarea"
            placeholder="Optional note..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="resize-none"
          />
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            data-ocid="admin.approval_action.cancel_button"
            onClick={() => {
              setNote("");
              onClose();
            }}
          >
            Cancel
          </Button>
          <Button
            data-ocid="admin.approval_action.confirm_button"
            disabled={isPending}
            onClick={() => {
              onConfirm(note);
              setNote("");
            }}
            style={{
              background:
                action === "approve"
                  ? "oklch(0.48 0.18 145)"
                  : "oklch(0.50 0.22 25)",
              color: "white",
            }}
          >
            {isPending
              ? "Processing..."
              : action === "approve"
                ? "✅ Approve"
                : "❌ Reject"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function AdminDashboard() {
  const { clear } = useInternetIdentity();
  const [dateFilter, setDateFilter] = useState(getTodayString());
  const [bookerFilter, setBookerFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [registerName, setRegisterName] = useState("");
  const [registerDialogOpen, setRegisterDialogOpen] = useState(false);
  const [actionDialog, setActionDialog] = useState<{
    open: boolean;
    action: "approve" | "reject";
    record: SyncRecord | null;
  }>({ open: false, action: "approve", record: null });

  const { data: stats, refetch: refetchStats } = useAdminStats(
    dateFilter || undefined,
  );
  const { data: allRecords = [], refetch: refetchRecords } = useAllRecords(
    dateFilter || undefined,
  );
  const { data: bookers = [] } = useListBookers();
  const { data: pendingApprovals = [] } = usePendingApprovals();
  const registerMutation = useRegisterBooker();
  const approveMutation = useApproveRecord();
  const rejectMutation = useRejectRecord();

  const pendingCount = pendingApprovals.length;

  const handleRegisterBooker = async () => {
    if (!registerName.trim()) return;
    try {
      await registerMutation.mutateAsync(registerName.trim());
      toast.success(`Booker "${registerName}" registered successfully ✅`);
      setRegisterName("");
      setRegisterDialogOpen(false);
    } catch (err: any) {
      toast.error(err.message ?? "Failed to register booker");
    }
  };

  const handleActionConfirm = async (note: string) => {
    if (!actionDialog.record) return;
    const id = actionDialog.record.id;
    const noteVal = note.trim() || null;
    try {
      if (actionDialog.action === "approve") {
        await approveMutation.mutateAsync({ id, note: noteVal });
        toast.success("✅ Record approve ho gaya!");
      } else {
        await rejectMutation.mutateAsync({ id, note: noteVal });
        toast.error("❌ Record reject ho gaya.");
      }
      setActionDialog({ open: false, action: "approve", record: null });
    } catch (err: any) {
      toast.error(err.message ?? "Action fail ho gaya");
    }
  };

  const filteredRecords = allRecords.filter((r) => {
    if (bookerFilter !== "all" && r.bookerName !== bookerFilter) return false;
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    return true;
  });

  const uniqueBookers = Array.from(
    new Set(allRecords.map((r) => r.bookerName)),
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header
        className="text-white px-4 py-4 sticky top-0 z-40 shadow-lg"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.12 0.07 258), oklch(0.20 0.06 255))",
        }}
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between">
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
              <p
                className="text-xs font-semibold"
                style={{ color: "oklch(0.72 0.18 200)" }}
              >
                Mr Zeeshan Nisar 👨‍💼
              </p>
              <p className="text-xs opacity-60">Admin Dashboard</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {pendingCount > 0 && (
              <motion.div
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold"
                style={{
                  background: "oklch(0.65 0.18 50 / 0.9)",
                  color: "white",
                }}
              >
                <Bell className="w-3.5 h-3.5" />
                {pendingCount} Pending
              </motion.div>
            )}
            <Button
              variant="ghost"
              size="sm"
              data-ocid="nav.logout.button"
              onClick={() => clear()}
              className="text-white hover:bg-white/10 gap-1.5"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pb-10 pt-5">
        {/* Pending Approval Banner */}
        <AnimatePresence>
          {pendingCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mb-5 rounded-xl px-4 py-3 flex items-center gap-3"
              style={{
                background: "oklch(0.65 0.18 65 / 0.12)",
                border: "2px solid oklch(0.65 0.18 65 / 0.4)",
                animation: "pulse-border 2s ease-in-out infinite",
              }}
              data-ocid="admin.pending_banner.card"
            >
              <motion.span
                animate={{ rotate: [0, -8, 8, 0] }}
                transition={{
                  duration: 0.8,
                  repeat: Number.POSITIVE_INFINITY,
                  repeatDelay: 2,
                }}
                className="text-xl"
              >
                ⚠️
              </motion.span>
              <div className="flex-1">
                <p
                  className="text-sm font-semibold"
                  style={{ color: "oklch(0.45 0.15 55)" }}
                >
                  {pendingCount} record{pendingCount > 1 ? "s" : ""} pending
                  approval! Zara check karein.
                </p>
              </div>
              <span
                className="text-xs font-bold px-2 py-0.5 rounded-full animate-bounce"
                style={{ background: "oklch(0.65 0.18 65)", color: "white" }}
              >
                {pendingCount}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Date Filter */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <div className="flex items-center gap-2">
            <Label htmlFor="date-filter" className="text-sm font-medium">
              Date:
            </Label>
            <Input
              id="date-filter"
              type="date"
              data-ocid="admin.date_filter.input"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="h-9 w-auto"
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              refetchStats();
              refetchRecords();
            }}
            className="gap-1.5 h-9"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </Button>
          <Dialog
            open={registerDialogOpen}
            onOpenChange={setRegisterDialogOpen}
          >
            <Button
              data-ocid="admin.register_booker.open_modal_button"
              size="sm"
              className="gap-1.5 h-9 ml-auto"
              style={{ background: "oklch(0.28 0.09 255)", color: "white" }}
              onClick={() => setRegisterDialogOpen(true)}
            >
              <PlusCircle className="w-4 h-4" />
              Register Booker
            </Button>
            <DialogContent data-ocid="admin.register_booker.dialog">
              <DialogHeader>
                <DialogTitle className="font-display">
                  Register New Order Booker
                </DialogTitle>
              </DialogHeader>
              <div className="py-2 space-y-3">
                <Label htmlFor="reg-name">Full Name</Label>
                <Input
                  id="reg-name"
                  placeholder="e.g. Ahmed Khan"
                  value={registerName}
                  onChange={(e) => setRegisterName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleRegisterBooker()}
                />
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  data-ocid="admin.register_booker.cancel_button"
                  onClick={() => setRegisterDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  data-ocid="admin.register_booker.confirm_button"
                  onClick={handleRegisterBooker}
                  disabled={registerMutation.isPending || !registerName.trim()}
                  style={{ background: "oklch(0.28 0.09 255)", color: "white" }}
                >
                  {registerMutation.isPending ? "Registering..." : "Register"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div
          data-ocid="admin.stats.card"
          className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6"
        >
          {[
            {
              label: "Total Orders",
              value: stats?.totalRecords?.toString() ?? "—",
              icon: BarChart2,
              color: "oklch(0.28 0.09 255)",
              bg: "oklch(0.28 0.09 255 / 0.1)",
            },
            {
              label: "On Time ⏱️",
              value: stats?.onTime?.toString() ?? "—",
              icon: Clock,
              color: "oklch(0.48 0.18 145)",
              bg: "oklch(0.48 0.18 145 / 0.1)",
            },
            {
              label: "Late ⚠️",
              value: stats?.late?.toString() ?? "—",
              icon: AlertTriangle,
              color: "oklch(0.60 0.18 65)",
              bg: "oklch(0.60 0.18 65 / 0.1)",
            },
            {
              label: "Missed ❌",
              value: stats?.missed?.toString() ?? "—",
              icon: XCircle,
              color: "oklch(0.50 0.22 25)",
              bg: "oklch(0.50 0.22 25 / 0.1)",
            },
            {
              label: "🏆 Performance",
              value: stats ? `${stats.overallPerformancePct.toFixed(1)}%` : "—",
              icon: TrendingUp,
              color: "oklch(0.72 0.18 200)",
              bg: "oklch(0.72 0.18 200 / 0.1)",
              span2: true,
            },
          ].map(({ label, value, icon: Icon, color, bg, span2 }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`rounded-xl p-4 ${span2 ? "col-span-2 md:col-span-1" : ""}`}
              style={{
                background: bg,
                border: `1px solid ${color.replace(")", " / 0.2)")}`,
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-4 h-4" style={{ color }} />
                <span className="text-xs text-muted-foreground font-medium">
                  {label}
                </span>
              </div>
              <p className="font-display text-2xl font-bold" style={{ color }}>
                {value}
              </p>
            </motion.div>
          ))}
        </div>

        <Tabs defaultValue="bookers">
          <TabsList className="mb-4" data-ocid="admin.tabs.tab">
            <TabsTrigger value="bookers" data-ocid="admin.bookers.tab">
              <Users className="w-4 h-4 mr-1.5" />👥 Bookers
            </TabsTrigger>
            <TabsTrigger value="records" data-ocid="admin.records.tab">
              <BarChart2 className="w-4 h-4 mr-1.5" />📋 Records
            </TabsTrigger>
            <TabsTrigger
              value="approvals"
              data-ocid="admin.approvals.tab"
              className="relative"
            >
              <Bell className="w-4 h-4 mr-1.5" />🔔 Approvals
              {pendingCount > 0 && (
                <motion.span
                  animate={{ scale: [1, 1.25, 1] }}
                  transition={{
                    duration: 0.9,
                    repeat: Number.POSITIVE_INFINITY,
                  }}
                  className="absolute -top-1.5 -right-1.5 min-w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{ background: "oklch(0.55 0.22 30)" }}
                >
                  {pendingCount}
                </motion.span>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Booker Breakdown */}
          <TabsContent value="bookers">
            {stats?.bookerBreakdown && stats.bookerBreakdown.length > 0 && (
              <Card className="shadow-card mb-4">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="font-display text-base">
                    🏆 Performance Chart
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-3">
                  {stats.bookerBreakdown.map((b, i) => (
                    <motion.div
                      key={b.bookerId.toString()}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.06 }}
                    >
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-medium">{b.bookerName}</span>
                        <span
                          className="font-bold"
                          style={{
                            color:
                              b.performancePct >= 80
                                ? "oklch(0.48 0.18 145)"
                                : b.performancePct >= 50
                                  ? "oklch(0.60 0.18 65)"
                                  : "oklch(0.50 0.22 25)",
                          }}
                        >
                          {b.performancePct.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${Math.max(b.performancePct, 2)}%`,
                            background:
                              b.performancePct >= 80
                                ? "oklch(0.48 0.18 145)"
                                : b.performancePct >= 50
                                  ? "oklch(0.60 0.18 65)"
                                  : "oklch(0.50 0.22 25)",
                          }}
                        />
                      </div>
                    </motion.div>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card className="shadow-card">
              <CardContent className="p-0">
                {!stats?.bookerBreakdown ||
                stats.bookerBreakdown.length === 0 ? (
                  <div
                    data-ocid="admin.bookers.empty_state"
                    className="text-center py-10"
                  >
                    <Users className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm text-muted-foreground">
                      No booker data for this date
                    </p>
                  </div>
                ) : (
                  <div
                    data-ocid="admin.bookers.table"
                    className="overflow-x-auto"
                  >
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead className="text-center">Total</TableHead>
                          <TableHead className="text-center">On Time</TableHead>
                          <TableHead className="text-center">Late</TableHead>
                          <TableHead className="text-center">Missed</TableHead>
                          <TableHead className="text-center">Pending</TableHead>
                          <TableHead className="text-center">Score</TableHead>
                          <TableHead className="text-center">Streak</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stats.bookerBreakdown.map((b, idx) => (
                          <motion.tr
                            key={b.bookerId.toString()}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            data-ocid={`admin.bookers.row.${idx + 1}`}
                            className="border-b transition-colors hover:bg-muted/50"
                          >
                            <TableCell className="font-medium">
                              {b.bookerName}
                            </TableCell>
                            <TableCell className="text-center">
                              {b.total.toString()}
                            </TableCell>
                            <TableCell className="text-center">
                              <span
                                style={{ color: "oklch(0.48 0.18 145)" }}
                                className="font-semibold"
                              >
                                {b.onTime.toString()}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              <span
                                style={{ color: "oklch(0.60 0.18 65)" }}
                                className="font-semibold"
                              >
                                {b.late.toString()}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              <span
                                style={{ color: "oklch(0.50 0.22 25)" }}
                                className="font-semibold"
                              >
                                {b.missed.toString()}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              {Number(b.pendingApprovals) > 0 ? (
                                <motion.span
                                  animate={{ opacity: [1, 0.5, 1] }}
                                  transition={{
                                    duration: 1.5,
                                    repeat: Number.POSITIVE_INFINITY,
                                  }}
                                  className="font-bold"
                                  style={{ color: "oklch(0.60 0.18 65)" }}
                                >
                                  {b.pendingApprovals.toString()}
                                </motion.span>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-center">
                              <span
                                className="font-bold"
                                style={{
                                  color:
                                    b.performancePct >= 80
                                      ? "oklch(0.48 0.18 145)"
                                      : b.performancePct >= 50
                                        ? "oklch(0.60 0.18 65)"
                                        : "oklch(0.50 0.22 25)",
                                }}
                              >
                                {b.performancePct.toFixed(1)}%
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              {Number(b.currentStreak) > 0 ? (
                                <span className="flex items-center justify-center gap-1">
                                  <Flame
                                    className="w-3.5 h-3.5"
                                    style={{ color: "oklch(0.70 0.18 65)" }}
                                  />
                                  <span className="font-semibold text-sm">
                                    {b.currentStreak.toString()}
                                  </span>
                                </span>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </TableCell>
                          </motion.tr>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Records Tab */}
          <TabsContent value="records">
            <div className="flex flex-wrap gap-3 mb-4">
              <Select value={bookerFilter} onValueChange={setBookerFilter}>
                <SelectTrigger
                  data-ocid="admin.booker_filter.select"
                  className="w-44 h-9"
                >
                  <SelectValue placeholder="All Bookers" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Bookers</SelectItem>
                  {uniqueBookers.map((name) => (
                    <SelectItem key={name} value={name}>
                      {name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-36 h-9">
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="onTime">On Time</SelectItem>
                  <SelectItem value="late">Late</SelectItem>
                  <SelectItem value="missed">Missed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Card className="shadow-card">
              <CardContent className="p-0">
                {filteredRecords.length === 0 ? (
                  <div
                    data-ocid="admin.records.empty_state"
                    className="text-center py-10"
                  >
                    <BarChart2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm text-muted-foreground">
                      No records found
                    </p>
                  </div>
                ) : (
                  <div
                    data-ocid="admin.records.table"
                    className="overflow-x-auto"
                  >
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Booker</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Approval</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredRecords.map((record, idx) => (
                          <TableRow
                            key={record.id.toString()}
                            data-ocid={`admin.records.row.${idx + 1}`}
                          >
                            <TableCell className="font-medium">
                              {record.bookerName}
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                status={record.status as SyncStatus}
                                size="sm"
                              />
                            </TableCell>
                            <TableCell>
                              <ApprovalBadge status={record.approvalStatus} />
                            </TableCell>
                            <TableCell className="text-muted-foreground text-sm">
                              {record.date}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Approvals Tab */}
          <TabsContent value="approvals">
            {pendingApprovals.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                data-ocid="admin.approvals.empty_state"
                className="text-center py-16"
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                  className="text-5xl mb-4"
                >
                  ✅
                </motion.div>
                <p className="text-lg font-semibold text-muted-foreground">
                  Koi pending approval nahi! ✅
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  Sab records reviewed hain.
                </p>
              </motion.div>
            ) : (
              <Card className="shadow-card">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="font-display text-base flex items-center gap-2">
                    <Bell
                      className="w-4 h-4"
                      style={{ color: "oklch(0.60 0.18 65)" }}
                    />
                    Pending Approvals
                    <Badge
                      className="ml-1 animate-bounce"
                      style={{
                        background: "oklch(0.60 0.18 65)",
                        color: "white",
                      }}
                    >
                      {pendingCount}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Booker</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Time</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Reason</TableHead>
                          <TableHead className="text-center">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingApprovals.map((record, idx) => (
                          <motion.tr
                            key={record.id.toString()}
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.06 }}
                            data-ocid={`admin.approvals.row.${idx + 1}`}
                            className="border-b transition-colors hover:bg-muted/50"
                          >
                            {/* Booker Name — bold & highlighted */}
                            <TableCell>
                              <span
                                className="inline-flex items-center gap-1.5 font-bold text-base rounded-md px-2 py-0.5"
                                style={{
                                  color: "oklch(0.28 0.09 255)",
                                  background: "oklch(0.28 0.09 255 / 0.08)",
                                  border:
                                    "1px solid oklch(0.28 0.09 255 / 0.18)",
                                }}
                              >
                                👤 {record.bookerName}
                              </span>
                            </TableCell>
                            <TableCell className="text-sm">
                              {record.date}
                            </TableCell>
                            {/* Sync Time — bold mono & red-tinted */}
                            <TableCell>
                              <span
                                className="inline-flex items-center gap-1 font-bold font-mono text-sm rounded-md px-2 py-0.5"
                                style={{
                                  color: "oklch(0.50 0.22 25)",
                                  background: "oklch(0.50 0.22 25 / 0.08)",
                                  border:
                                    "1px solid oklch(0.50 0.22 25 / 0.20)",
                                }}
                              >
                                🕐{" "}
                                {record.syncTime
                                  ? new Date(
                                      Number(record.syncTime) / 1_000_000,
                                    ).toLocaleTimeString("en-PK", {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })
                                  : "—"}
                              </span>
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                status={record.status as SyncStatus}
                                size="sm"
                              />
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-32 truncate">
                              {record.reason ?? "—"}
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2 justify-center">
                                <Button
                                  size="sm"
                                  data-ocid={`admin.approvals.approve.button.${idx + 1}`}
                                  className="h-7 px-2 text-xs"
                                  style={{
                                    background: "oklch(0.48 0.18 145)",
                                    color: "white",
                                  }}
                                  onClick={() =>
                                    setActionDialog({
                                      open: true,
                                      action: "approve",
                                      record,
                                    })
                                  }
                                >
                                  ✅ Approve
                                </Button>
                                <Button
                                  size="sm"
                                  data-ocid={`admin.approvals.reject.button.${idx + 1}`}
                                  className="h-7 px-2 text-xs"
                                  style={{
                                    background: "oklch(0.50 0.22 25)",
                                    color: "white",
                                  }}
                                  onClick={() =>
                                    setActionDialog({
                                      open: true,
                                      action: "reject",
                                      record,
                                    })
                                  }
                                >
                                  ❌ Reject
                                </Button>
                              </div>
                            </TableCell>
                          </motion.tr>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Registered Bookers List */}
        {bookers.length > 0 && (
          <Card className="shadow-card mt-4">
            <CardHeader className="pb-2 pt-4 px-4">
              <CardTitle className="font-display text-sm flex items-center gap-2">
                <Users
                  className="w-4 h-4"
                  style={{ color: "oklch(0.72 0.18 200)" }}
                />
                Registered Order Bookers ({bookers.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <div className="flex flex-wrap gap-2">
                {bookers.map(([, name]) => (
                  <span
                    key={name}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
                    style={{
                      background: "oklch(0.28 0.09 255 / 0.1)",
                      color: "oklch(0.28 0.09 255)",
                      border: "1px solid oklch(0.28 0.09 255 / 0.25)",
                    }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: "oklch(0.28 0.09 255)" }}
                    />
                    {name}
                  </span>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Action Dialog */}
      <ActionDialog
        open={actionDialog.open}
        onClose={() =>
          setActionDialog({ open: false, action: "approve", record: null })
        }
        onConfirm={handleActionConfirm}
        action={actionDialog.action}
        isPending={approveMutation.isPending || rejectMutation.isPending}
      />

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
