import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  AlertTriangle,
  BarChart2,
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
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { StatusBadge } from "../components/StatusBadge";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAdminStats,
  useAllRecords,
  useListBookers,
  useRegisterBooker,
} from "../hooks/useQueries";
import { getTodayString } from "../utils/timeUtils";
import type { SyncStatus } from "../utils/timeUtils";

export function AdminDashboard() {
  const { clear } = useInternetIdentity();
  const [dateFilter, setDateFilter] = useState(getTodayString());
  const [bookerFilter, setBookerFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [registerName, setRegisterName] = useState("");
  const [registerDialogOpen, setRegisterDialogOpen] = useState(false);

  const { data: stats, refetch: refetchStats } = useAdminStats(
    dateFilter || undefined,
  );
  const { data: allRecords = [], refetch: refetchRecords } = useAllRecords(
    dateFilter || undefined,
  );
  const { data: bookers = [] } = useListBookers();
  const registerMutation = useRegisterBooker();

  const handleRegisterBooker = async () => {
    if (!registerName.trim()) return;
    try {
      await registerMutation.mutateAsync(registerName.trim());
      toast.success(`Booker "${registerName}" registered successfully`);
      setRegisterName("");
      setRegisterDialogOpen(false);
    } catch (err: any) {
      toast.error(err.message ?? "Failed to register booker");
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
              <h1 className="font-display text-base font-bold">ZeeSync Pro</h1>
              <p className="text-xs" style={{ color: "oklch(0.72 0.18 200)" }}>
                Admin Dashboard
              </p>
            </div>
          </div>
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
      </header>

      <main className="max-w-5xl mx-auto px-4 pb-10 pt-5">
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
            <DialogTrigger asChild>
              <Button
                data-ocid="admin.register_booker.open_modal_button"
                size="sm"
                className="gap-1.5 h-9 ml-auto"
                style={{ background: "oklch(0.28 0.09 255)", color: "white" }}
              >
                <PlusCircle className="w-4 h-4" />
                Register Booker
              </Button>
            </DialogTrigger>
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
              label: "On Time",
              value: stats?.onTime?.toString() ?? "—",
              icon: Clock,
              color: "oklch(0.48 0.18 145)",
              bg: "oklch(0.48 0.18 145 / 0.1)",
            },
            {
              label: "Late",
              value: stats?.late?.toString() ?? "—",
              icon: AlertTriangle,
              color: "oklch(0.60 0.18 65)",
              bg: "oklch(0.60 0.18 65 / 0.1)",
            },
            {
              label: "Missed",
              value: stats?.missed?.toString() ?? "—",
              icon: XCircle,
              color: "oklch(0.50 0.22 25)",
              bg: "oklch(0.50 0.22 25 / 0.1)",
            },
            {
              label: "Performance",
              value: stats ? `${stats.overallPerformancePct.toFixed(1)}%` : "—",
              icon: TrendingUp,
              color: "oklch(0.72 0.18 200)",
              bg: "oklch(0.72 0.18 200 / 0.1)",
              span2: true,
            },
          ].map(({ label, value, icon: Icon, color, bg, span2 }) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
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
              <Users className="w-4 h-4 mr-1.5" />
              Booker Performance
            </TabsTrigger>
            <TabsTrigger value="records" data-ocid="admin.records.tab">
              <BarChart2 className="w-4 h-4 mr-1.5" />
              All Records
            </TabsTrigger>
          </TabsList>

          {/* Booker Breakdown */}
          <TabsContent value="bookers">
            {/* Performance Chart */}
            {stats?.bookerBreakdown && stats.bookerBreakdown.length > 0 && (
              <Card className="shadow-card mb-4">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="font-display text-base">
                    Performance Chart
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-3">
                  {stats.bookerBreakdown.map((b) => (
                    <div key={b.bookerId.toString()}>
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
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Booker Table */}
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
                          <TableHead className="text-center">Score</TableHead>
                          <TableHead className="text-center">Streak</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {stats.bookerBreakdown.map((b, idx) => (
                          <TableRow
                            key={b.bookerId.toString()}
                            data-ocid={`admin.bookers.row.${idx + 1}`}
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
                          </TableRow>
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
            {/* Filters */}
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
                          <TableHead>Order No</TableHead>
                          <TableHead>Shop</TableHead>
                          <TableHead className="text-right">Amount</TableHead>
                          <TableHead>Status</TableHead>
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
                            <TableCell className="font-mono text-sm">
                              {record.orderNo}
                            </TableCell>
                            <TableCell>{record.shopName}</TableCell>
                            <TableCell className="text-right font-medium">
                              PKR {record.amount.toLocaleString()}
                            </TableCell>
                            <TableCell>
                              <StatusBadge
                                status={record.status as SyncStatus}
                                size="sm"
                              />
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

      {/* Footer */}
      <footer className="text-center py-5 border-t">
        <p className="text-xs text-muted-foreground">
          Created by Mr Zeeshan Nisar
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
