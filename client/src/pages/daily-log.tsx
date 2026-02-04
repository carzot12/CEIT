import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { useDailyLogs, useCreateDailyLog, useUpdateDailyLog, useDeleteDailyLog } from "@/hooks/use-daily-logs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Plus, Pencil, Trash2, ChevronDown, ChevronUp, Lightbulb, AlertTriangle, AlertCircle, FileText, Calendar } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import type { DailyLog, UserProject } from "@shared/schema";

export default function DailyLogPage() {
  const { data: logs, isLoading } = useDailyLogs();
  const { data: activeProject } = useQuery<UserProject | null>({
    queryKey: ["/api/projects/active"],
  });
  const createLog = useCreateDailyLog();
  const hasActiveProject = !!activeProject;
  const updateLog = useUpdateDailyLog();
  const deleteLog = useDeleteDailyLog();
  const { toast } = useToast();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLog, setEditingLog] = useState<DailyLog | null>(null);
  const [viewingLog, setViewingLog] = useState<DailyLog | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [formData, setFormData] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    learned: "",
    challenges: "",
    problems: "",
    notes: "",
  });

  const handleOpenForm = (log?: DailyLog) => {
    if (log) {
      setEditingLog(log);
      setFormData({
        date: format(new Date(log.date), "yyyy-MM-dd"),
        learned: log.learned || "",
        challenges: log.challenges || "",
        problems: log.problems || "",
        notes: log.notes || "",
      });
    } else {
      setEditingLog(null);
      setFormData({
        date: format(new Date(), "yyyy-MM-dd"),
        learned: "",
        challenges: "",
        problems: "",
        notes: "",
      });
    }
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingLog(null);
  };

  const handleSubmit = async () => {
    try {
      if (editingLog) {
        await updateLog.mutateAsync({
          id: editingLog.id,
          date: formData.date,
          learned: formData.learned || undefined,
          challenges: formData.challenges || undefined,
          problems: formData.problems || undefined,
          notes: formData.notes || undefined,
        });
        toast({ title: "Log entry updated successfully" });
      } else {
        await createLog.mutateAsync({
          date: formData.date,
          learned: formData.learned || undefined,
          challenges: formData.challenges || undefined,
          problems: formData.problems || undefined,
          notes: formData.notes || undefined,
        });
        toast({ title: "Log entry created successfully" });
      }
      handleCloseForm();
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save log entry",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteLog.mutateAsync(id);
      toast({ title: "Log entry deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete log entry",
        variant: "destructive",
      });
    }
  };

  const toggleExpanded = (id: number) => {
    const newExpanded = new Set(expandedIds);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedIds(newExpanded);
  };

  const truncateText = (text: string | null | undefined, maxLength: number = 100) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <Layout>
      <div className="space-y-8 max-w-4xl mx-auto">
        {!hasActiveProject && (
          <Alert variant="destructive" data-testid="alert-no-project">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No Active Internship</AlertTitle>
            <AlertDescription>
              You need an active internship project to add and view log entries.{" "}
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
              Daily <span className="text-gradient">Logbook</span>
            </h1>
            <p className="text-muted-foreground mt-1">Document your daily learnings, challenges, and progress</p>
          </div>
          <Button
            onClick={() => handleOpenForm()}
            className="gradient-primary border-0 shadow-lg shadow-primary/20"
            data-testid="button-add-log"
          >
            <Plus className="mr-2 w-4 h-4" />
            Add Log Entry
          </Button>
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Log Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : logs && logs.length > 0 ? (
              <div className="space-y-4" data-testid="list-log-entries">
                {logs.map((log) => {
                  const isExpanded = expandedIds.has(log.id);
                  return (
                    <Collapsible
                      key={log.id}
                      open={isExpanded}
                      onOpenChange={() => toggleExpanded(log.id)}
                    >
                      <Card className="border-slate-200" data-testid={`card-log-${log.id}`}>
                        <CardHeader className="pb-2">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <Calendar className="w-4 h-4 text-slate-400" />
                                <span className="font-semibold text-slate-900" data-testid={`text-date-${log.id}`}>
                                  {format(new Date(log.date), "MMMM dd, yyyy")}
                                </span>
                              </div>
                              {log.learned && (
                                <p className="text-sm text-slate-600" data-testid={`text-preview-${log.id}`}>
                                  {truncateText(log.learned)}
                                </p>
                              )}
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setViewingLog(log);
                                }}
                                data-testid={`button-view-${log.id}`}
                              >
                                <BookOpen className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleOpenForm(log);
                                }}
                                data-testid={`button-edit-${log.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(log.id);
                                }}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                data-testid={`button-delete-${log.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              <CollapsibleTrigger asChild>
                                <Button variant="ghost" size="icon" data-testid={`button-expand-${log.id}`}>
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </Button>
                              </CollapsibleTrigger>
                            </div>
                          </div>
                        </CardHeader>
                        <CollapsibleContent>
                          <CardContent className="pt-0">
                            <div className="space-y-4 border-t border-slate-100 pt-4">
                              {log.learned && (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm font-medium text-green-700">
                                    <Lightbulb className="w-4 h-4" />
                                    What I Learned
                                  </div>
                                  <p className="text-sm text-slate-600 pl-6 whitespace-pre-wrap" data-testid={`text-learned-${log.id}`}>
                                    {log.learned}
                                  </p>
                                </div>
                              )}
                              {log.challenges && (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm font-medium text-amber-700">
                                    <AlertTriangle className="w-4 h-4" />
                                    Challenges
                                  </div>
                                  <p className="text-sm text-slate-600 pl-6 whitespace-pre-wrap" data-testid={`text-challenges-${log.id}`}>
                                    {log.challenges}
                                  </p>
                                </div>
                              )}
                              {log.problems && (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm font-medium text-red-700">
                                    <AlertCircle className="w-4 h-4" />
                                    Problems
                                  </div>
                                  <p className="text-sm text-slate-600 pl-6 whitespace-pre-wrap" data-testid={`text-problems-${log.id}`}>
                                    {log.problems}
                                  </p>
                                </div>
                              )}
                              {log.notes && (
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                                    <FileText className="w-4 h-4" />
                                    Notes
                                  </div>
                                  <p className="text-sm text-slate-600 pl-6 whitespace-pre-wrap" data-testid={`text-notes-${log.id}`}>
                                    {log.notes}
                                  </p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </CollapsibleContent>
                      </Card>
                    </Collapsible>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No log entries yet.</p>
                <Button
                  variant="ghost"
                  className="text-blue-600"
                  onClick={() => handleOpenForm()}
                  data-testid="button-add-first-log"
                >
                  Add your first log entry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto" data-testid="dialog-log-form">
            <DialogHeader>
              <DialogTitle className="font-display">
                {editingLog ? "Edit Log Entry" : "Add Log Entry"}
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
              <div className="space-y-2">
                <Label htmlFor="learned" className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-green-600" />
                  What I Learned
                </Label>
                <Textarea
                  id="learned"
                  value={formData.learned}
                  onChange={(e) => setFormData({ ...formData, learned: e.target.value })}
                  placeholder="Describe what you learned today..."
                  rows={3}
                  data-testid="input-learned"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="challenges" className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  Challenges
                </Label>
                <Textarea
                  id="challenges"
                  value={formData.challenges}
                  onChange={(e) => setFormData({ ...formData, challenges: e.target.value })}
                  placeholder="What challenges did you face?"
                  rows={3}
                  data-testid="input-challenges"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="problems" className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  Problems
                </Label>
                <Textarea
                  id="problems"
                  value={formData.problems}
                  onChange={(e) => setFormData({ ...formData, problems: e.target.value })}
                  placeholder="Any problems encountered?"
                  rows={3}
                  data-testid="input-problems"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes" className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-600" />
                  Notes (optional)
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Any additional notes..."
                  rows={3}
                  data-testid="input-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={handleCloseForm} data-testid="button-cancel">
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={createLog.isPending || updateLog.isPending}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="button-submit"
              >
                {createLog.isPending || updateLog.isPending
                  ? "Saving..."
                  : editingLog
                  ? "Update"
                  : "Create"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={!!viewingLog} onOpenChange={(open) => !open && setViewingLog(null)}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto" data-testid="dialog-log-view">
            <DialogHeader>
              <DialogTitle className="font-display flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                {viewingLog && format(new Date(viewingLog.date), "MMMM dd, yyyy")}
              </DialogTitle>
            </DialogHeader>
            {viewingLog && (
              <div className="space-y-6 py-4">
                {viewingLog.learned && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-green-700">
                      <Lightbulb className="w-4 h-4" />
                      What I Learned
                    </div>
                    <p className="text-slate-600 whitespace-pre-wrap bg-green-50 p-4 rounded-lg" data-testid="view-learned">
                      {viewingLog.learned}
                    </p>
                  </div>
                )}
                {viewingLog.challenges && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-amber-700">
                      <AlertTriangle className="w-4 h-4" />
                      Challenges
                    </div>
                    <p className="text-slate-600 whitespace-pre-wrap bg-amber-50 p-4 rounded-lg" data-testid="view-challenges">
                      {viewingLog.challenges}
                    </p>
                  </div>
                )}
                {viewingLog.problems && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-red-700">
                      <AlertCircle className="w-4 h-4" />
                      Problems
                    </div>
                    <p className="text-slate-600 whitespace-pre-wrap bg-red-50 p-4 rounded-lg" data-testid="view-problems">
                      {viewingLog.problems}
                    </p>
                  </div>
                )}
                {viewingLog.notes && (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 font-medium text-slate-700">
                      <FileText className="w-4 h-4" />
                      Notes
                    </div>
                    <p className="text-slate-600 whitespace-pre-wrap bg-slate-50 p-4 rounded-lg" data-testid="view-notes">
                      {viewingLog.notes}
                    </p>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setViewingLog(null)} data-testid="button-close-view">
                Close
              </Button>
              <Button
                onClick={() => {
                  if (viewingLog) {
                    handleOpenForm(viewingLog);
                    setViewingLog(null);
                  }
                }}
                className="bg-blue-600 hover:bg-blue-700"
                data-testid="button-edit-from-view"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
