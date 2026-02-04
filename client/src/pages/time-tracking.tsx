import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { useTimeEntries, useCreateTimeEntry, useUpdateTimeEntry, useDeleteTimeEntry } from "@/hooks/use-time-entries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Clock, Calendar, Plus, Pencil, Trash2, TrendingUp, Timer, Coffee, Download, Printer, AlertTriangle } from "lucide-react";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, parseISO } from "date-fns";
import { Link } from "wouter";
import type { TimeEntry, UserProject } from "@shared/schema";

function calculateNetHours(startTime: string, endTime: string | null | undefined, breakMinutes: number): number {
  if (!endTime) return 0;
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);
  const startMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;
  const netMinutes = endMinutes - startMinutes - (breakMinutes || 0);
  return Math.max(0, netMinutes / 60);
}

function formatHours(hours: number): string {
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  return `${h}h ${m}m`;
}

export default function TimeTrackingPage() {
  const { data: entries, isLoading } = useTimeEntries();
  const { data: activeProject } = useQuery<UserProject | null>({
    queryKey: ["/api/projects/active"],
  });
  const createEntry = useCreateTimeEntry();
  const updateEntry = useUpdateTimeEntry();
  const deleteEntry = useDeleteTimeEntry();
  const { toast } = useToast();
  const hasActiveProject = !!activeProject;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<TimeEntry | null>(null);
  const [formData, setFormData] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    startTime: "09:00",
    endTime: "17:00",
    breakMinutes: 60,
    notes: "",
  });

  const previewNetHours = useMemo(() => {
    return calculateNetHours(formData.startTime, formData.endTime, formData.breakMinutes);
  }, [formData.startTime, formData.endTime, formData.breakMinutes]);

  const stats = useMemo(() => {
    if (!entries || entries.length === 0) {
      return {
        weekHours: 0,
        monthHours: 0,
        overtime: 0,
        avgDailyHours: 0,
      };
    }

    const now = new Date();
    const weekStart = startOfWeek(now, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    let weekHours = 0;
    let monthHours = 0;
    const dailyHoursMap: Record<string, number> = {};

    entries.forEach((entry) => {
      const entryDate = new Date(entry.date);
      const netHours = calculateNetHours(entry.startTime, entry.endTime, entry.breakMinutes || 0);
      const dateKey = format(entryDate, "yyyy-MM-dd");

      if (!dailyHoursMap[dateKey]) {
        dailyHoursMap[dateKey] = 0;
      }
      dailyHoursMap[dateKey] += netHours;

      if (isWithinInterval(entryDate, { start: weekStart, end: weekEnd })) {
        weekHours += netHours;
      }
      if (isWithinInterval(entryDate, { start: monthStart, end: monthEnd })) {
        monthHours += netHours;
      }
    });

    const workingDaysThisMonth = Object.keys(dailyHoursMap).filter((date) => {
      const d = parseISO(date);
      return isWithinInterval(d, { start: monthStart, end: monthEnd });
    }).length;

    const avgDailyHours = workingDaysThisMonth > 0 ? monthHours / workingDaysThisMonth : 0;
    const standardDailyHours = 8;
    const overtime = Object.values(dailyHoursMap).reduce((acc, hours) => {
      return acc + Math.max(0, hours - standardDailyHours);
    }, 0);

    return { weekHours, monthHours, overtime, avgDailyHours };
  }, [entries]);

  const handleOpenForm = (entry?: TimeEntry) => {
    if (entry) {
      setEditingEntry(entry);
      setFormData({
        date: format(new Date(entry.date), "yyyy-MM-dd"),
        startTime: entry.startTime,
        endTime: entry.endTime || "17:00",
        breakMinutes: entry.breakMinutes || 0,
        notes: entry.notes || "",
      });
    } else {
      setEditingEntry(null);
      setFormData({
        date: format(new Date(), "yyyy-MM-dd"),
        startTime: "09:00",
        endTime: "17:00",
        breakMinutes: 60,
        notes: "",
      });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingEntry) {
        await updateEntry.mutateAsync({
          id: editingEntry.id,
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
          breakMinutes: formData.breakMinutes,
          notes: formData.notes || undefined,
        });
        toast({ title: "Time entry updated successfully" });
      } else {
        await createEntry.mutateAsync({
          date: formData.date,
          startTime: formData.startTime,
          endTime: formData.endTime,
          breakMinutes: formData.breakMinutes,
          notes: formData.notes || undefined,
        });
        toast({ title: "Time entry created successfully" });
      }
      handleCloseForm();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save time entry",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteEntry.mutateAsync(id);
      toast({ title: "Time entry deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete time entry",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    if (!entries || entries.length === 0) {
      toast({ title: "No time entries to export", variant: "destructive" });
      return;
    }

    const csv = [
      ["Date", "Start Time", "End Time", "Break (min)", "Net Hours", "Notes"].join(";"),
      ...entries
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .map((entry) => {
          const netHours = calculateNetHours(entry.startTime, entry.endTime, entry.breakMinutes || 0);
          return [
            format(new Date(entry.date), "yyyy-MM-dd"),
            entry.startTime,
            entry.endTime || "",
            entry.breakMinutes || 0,
            netHours.toFixed(2),
            entry.notes || "",
          ].join(";");
        }),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "time_entries.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export successful" });
  };

  const handlePrint = () => {
    if (!entries || entries.length === 0) {
      toast({ title: "No time entries to print", variant: "destructive" });
      return;
    }

    const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    const totalHours = sortedEntries.reduce((acc, entry) => {
      return acc + calculateNetHours(entry.startTime, entry.endTime, entry.breakMinutes || 0);
    }, 0);

    const printContent = `
      <html>
        <head>
          <title>Time Tracking Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; margin-bottom: 10px; }
            .summary { margin-bottom: 20px; padding: 10px; background: #f5f5f5; border-radius: 4px; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            tr:nth-child(even) { background-color: #fafafa; }
            .total { font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Time Tracking Report</h1>
          <div class="summary">
            <strong>Total Hours:</strong> ${formatHours(totalHours)} | 
            <strong>Entries:</strong> ${sortedEntries.length}
          </div>
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Start</th>
                <th>End</th>
                <th>Break</th>
                <th>Net Hours</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              ${sortedEntries.map((entry) => {
                const netHours = calculateNetHours(entry.startTime, entry.endTime, entry.breakMinutes || 0);
                return `
                  <tr>
                    <td>${format(new Date(entry.date), "MMM dd, yyyy")}</td>
                    <td>${entry.startTime}</td>
                    <td>${entry.endTime || "-"}</td>
                    <td>${entry.breakMinutes || 0}m</td>
                    <td>${formatHours(netHours)}</td>
                    <td>${entry.notes || "-"}</td>
                  </tr>
                `;
              }).join("")}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const statCards = [
    {
      title: "This Week",
      value: formatHours(stats.weekHours),
      icon: Calendar,
      gradient: "from-orange-500 to-amber-500",
    },
    {
      title: "This Month",
      value: formatHours(stats.monthHours),
      icon: Clock,
      gradient: "from-amber-500 to-orange-600",
    },
    {
      title: "Overtime",
      value: formatHours(stats.overtime),
      icon: TrendingUp,
      gradient: "from-rose-500 to-red-500",
    },
    {
      title: "Avg Daily",
      value: formatHours(stats.avgDailyHours),
      icon: Timer,
      gradient: "from-orange-600 to-rose-500",
    },
  ];

  return (
    <Layout>
      <div className="space-y-8 max-w-6xl mx-auto">
        {!hasActiveProject && (
          <Alert variant="destructive" data-testid="alert-no-project">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No Active Internship</AlertTitle>
            <AlertDescription>
              You need an active internship project to add and view time entries.{" "}
              <Link href="/projects" className="underline font-medium">
                Go to Projects
              </Link>{" "}
              to create or activate one.
            </AlertDescription>
          </Alert>
        )}
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold" data-testid="text-page-title">
              Time <span className="text-gradient">Tracking</span>
            </h1>
            <p className="text-muted-foreground mt-1">Track your working hours and breaks</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={!entries?.length}
              data-testid="button-export"
            >
              <Download className="mr-2 w-4 h-4" />
              Export
            </Button>
            <Button
              variant="outline"
              onClick={handlePrint}
              disabled={!entries?.length}
              data-testid="button-print"
            >
              <Printer className="mr-2 w-4 h-4" />
              Print
            </Button>
            <Button
              onClick={() => handleOpenForm()}
              className="gradient-primary border-0 shadow-lg shadow-primary/20"
              data-testid="button-add-entry"
            >
              <Plus className="mr-2 w-4 h-4" />
              Add Time Entry
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => (
            <Card key={stat.title} className="border-border/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300" data-testid={`card-stat-${stat.title.toLowerCase().replace(/\s/g, "-")}`}>
              <CardContent className="p-5">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-4`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                {isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <div className="text-2xl font-extrabold" data-testid={`text-stat-${stat.title.toLowerCase().replace(/\s/g, "-")}`}>
                    {stat.value}
                  </div>
                )}
                <p className="text-xs text-muted-foreground uppercase tracking-wide mt-1">{stat.title}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Time Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : entries && entries.length > 0 ? (
              <div className="overflow-x-auto">
                <Table data-testid="table-time-entries">
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Start</TableHead>
                      <TableHead>End</TableHead>
                      <TableHead>Break</TableHead>
                      <TableHead>Net Hours</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {entries
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((entry) => {
                        const netHours = calculateNetHours(entry.startTime, entry.endTime, entry.breakMinutes || 0);
                        return (
                          <TableRow key={entry.id} data-testid={`row-entry-${entry.id}`}>
                            <TableCell className="font-medium" data-testid={`text-date-${entry.id}`}>
                              {format(new Date(entry.date), "MMM dd, yyyy")}
                            </TableCell>
                            <TableCell data-testid={`text-start-${entry.id}`}>{entry.startTime}</TableCell>
                            <TableCell data-testid={`text-end-${entry.id}`}>{entry.endTime || "-"}</TableCell>
                            <TableCell data-testid={`text-break-${entry.id}`}>
                              <div className="flex items-center gap-1">
                                <Coffee className="w-3 h-3 text-slate-400" />
                                {entry.breakMinutes || 0}m
                              </div>
                            </TableCell>
                            <TableCell data-testid={`text-net-hours-${entry.id}`}>
                              <span className="font-semibold text-blue-600">{formatHours(netHours)}</span>
                            </TableCell>
                            <TableCell className="max-w-[200px] truncate" data-testid={`text-notes-${entry.id}`}>
                              {entry.notes || "-"}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleOpenForm(entry)}
                                  data-testid={`button-edit-${entry.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleDelete(entry.id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                  data-testid={`button-delete-${entry.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No time entries yet.</p>
                <Button
                  variant="ghost"
                  className="text-blue-600"
                  onClick={() => handleOpenForm()}
                  data-testid="button-add-first-entry"
                >
                  Add your first entry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-[425px]" data-testid="dialog-time-entry-form">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editingEntry ? "Edit Time Entry" : "Add Time Entry"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  data-testid="input-date"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    data-testid="input-start-time"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    data-testid="input-end-time"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="breakMinutes">Break Duration (minutes)</Label>
                <Input
                  id="breakMinutes"
                  type="number"
                  min="0"
                  value={formData.breakMinutes}
                  onChange={(e) => setFormData({ ...formData, breakMinutes: parseInt(e.target.value) || 0 })}
                  data-testid="input-break-minutes"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Notes (optional)</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="What did you work on?"
                  data-testid="input-notes"
                />
              </div>
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-100">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-blue-700 font-medium">Net Working Hours</span>
                  <span className="text-lg font-bold text-blue-900" data-testid="text-preview-net-hours">
                    {formatHours(previewNetHours)}
                  </span>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleCloseForm} data-testid="button-cancel">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createEntry.isPending || updateEntry.isPending}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="button-submit"
              >
                {createEntry.isPending || updateEntry.isPending
                  ? "Saving..."
                  : editingEntry
                  ? "Update"
                  : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
