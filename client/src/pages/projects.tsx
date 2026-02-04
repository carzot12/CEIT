import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { Loader2, Plus, Building2, MapPin, Calendar, Clock, CheckCircle2, Archive, Trash2, BarChart3, BookOpen, ListTodo, Languages, Star, Pencil, Phone, Mail, HardHat } from "lucide-react";
import type { UserProject } from "@shared/schema";

const newProjectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  company: z.string().min(1, "Company is required"),
  location: z.string().optional(),
  constructionSite: z.string().optional(),
  companyAddress: z.string().optional(),
  companyPhone: z.string().optional(),
  companyEmail: z.string().email().optional().or(z.literal("")),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
});

const editProjectSchema = z.object({
  title: z.string().min(1, "Title is required"),
  company: z.string().min(1, "Company is required"),
  location: z.string().optional(),
  constructionSite: z.string().optional(),
  companyAddress: z.string().optional(),
  companyPhone: z.string().optional(),
  companyEmail: z.string().email().optional().or(z.literal("")),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

const completionSchema = z.object({
  feedback: z.string().optional(),
  selfReflection: z.string().optional(),
  skillsLearned: z.string().optional(),
  rating: z.number().min(1).max(5),
});

type NewProjectFormData = z.infer<typeof newProjectSchema>;
type EditProjectFormData = z.infer<typeof editProjectSchema>;
type CompletionFormData = z.infer<typeof completionSchema>;

export default function ProjectsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("active");
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState<UserProject | null>(null);

  const newProjectForm = useForm<NewProjectFormData>({
    resolver: zodResolver(newProjectSchema),
    defaultValues: {
      title: "",
      company: "",
      location: "",
      constructionSite: "",
      companyAddress: "",
      companyPhone: "",
      companyEmail: "",
      startDate: "",
      endDate: "",
    },
  });

  const editProjectForm = useForm<EditProjectFormData>({
    resolver: zodResolver(editProjectSchema),
    defaultValues: {
      title: "",
      company: "",
      location: "",
      constructionSite: "",
      companyAddress: "",
      companyPhone: "",
      companyEmail: "",
      startDate: "",
      endDate: "",
    },
  });

  const completionForm = useForm<CompletionFormData>({
    resolver: zodResolver(completionSchema),
    defaultValues: {
      feedback: "",
      selfReflection: "",
      skillsLearned: "",
      rating: 5,
    },
  });

  const { data: projects = [], isLoading } = useQuery<UserProject[]>({
    queryKey: ["/api/projects"],
  });

  const { data: summaryData, isLoading: summaryLoading } = useQuery({
    queryKey: ["/api/projects", selectedProject?.id, "summary"],
    enabled: !!selectedProject && showSummaryDialog,
  });

  const createMutation = useMutation({
    mutationFn: async (data: NewProjectFormData) => {
      return await apiRequest("POST", "/api/projects", {
        ...data,
        startDate: new Date(data.startDate),
        endDate: data.endDate ? new Date(data.endDate) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects/active"] });
      setShowNewDialog(false);
      newProjectForm.reset();
      toast({ title: "Project created", description: "Your new internship has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create project.", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: EditProjectFormData }) => {
      return await apiRequest("PUT", `/api/projects/${id}`, {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : undefined,
        endDate: data.endDate ? new Date(data.endDate) : null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects/active"] });
      setShowEditDialog(false);
      setSelectedProject(null);
      toast({ title: "Project updated", description: "Internship details have been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update project.", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: CompletionFormData }) => {
      return await apiRequest("POST", `/api/projects/${id}/complete`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/todos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/daily-logs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/vocabulary"] });
      setShowCompleteDialog(false);
      setSelectedProject(null);
      completionForm.reset();
      toast({ title: "Internship completed", description: "Your feedback has been saved." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to complete project.", variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/projects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects/active"] });
      toast({ title: "Project deleted" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete project.", variant: "destructive" });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("PUT", `/api/projects/${id}`, { status: "archived" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      queryClient.invalidateQueries({ queryKey: ["/api/projects/active"] });
      toast({ title: "Project archived" });
    },
  });

  const activeProjects = projects.filter((p) => p.status === "active");
  const completedProjects = projects.filter((p) => p.status === "completed");
  const archivedProjects = projects.filter((p) => p.status === "archived");

  const handleNewProjectSubmit = (data: NewProjectFormData) => {
    createMutation.mutate(data);
  };

  const handleEditProjectSubmit = (data: EditProjectFormData) => {
    if (selectedProject) {
      updateMutation.mutate({ id: selectedProject.id, data });
    }
  };

  const handleCompleteSubmit = (data: CompletionFormData) => {
    if (selectedProject) {
      completeMutation.mutate({ id: selectedProject.id, data });
    }
  };

  const openEditDialog = (project: UserProject) => {
    setSelectedProject(project);
    editProjectForm.reset({
      title: project.title,
      company: project.company,
      location: project.location || "",
      constructionSite: project.constructionSite || "",
      companyAddress: project.companyAddress || "",
      companyPhone: project.companyPhone || "",
      companyEmail: project.companyEmail || "",
      startDate: project.startDate ? format(new Date(project.startDate), "yyyy-MM-dd") : "",
      endDate: project.endDate ? format(new Date(project.endDate), "yyyy-MM-dd") : "",
    });
    setShowEditDialog(true);
  };

  const renderProjectCard = (project: UserProject) => (
    <Card key={project.id} className="hover-elevate">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="text-lg">{project.title}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Building2 className="w-4 h-4" />
              {project.company}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={project.status === "active" ? "default" : project.status === "completed" ? "secondary" : "outline"}>
              {project.status}
            </Badge>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => openEditDialog(project)}
              data-testid={`button-edit-${project.id}`}
            >
              <Pencil className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {project.constructionSite && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <HardHat className="w-4 h-4" />
            {project.constructionSite}
          </div>
        )}
        {project.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            {project.location}
          </div>
        )}
        {project.companyPhone && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Phone className="w-4 h-4" />
            {project.companyPhone}
          </div>
        )}
        {project.companyEmail && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="w-4 h-4" />
            {project.companyEmail}
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-4 h-4" />
          Started {format(new Date(project.startDate), "MMM d, yyyy")}
          {project.completedAt && ` - Completed ${format(new Date(project.completedAt), "MMM d, yyyy")}`}
        </div>
        {project.rating && (
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={`w-4 h-4 ${i < project.rating! ? "fill-primary text-primary" : "text-muted"}`} />
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex gap-2 flex-wrap">
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setSelectedProject(project);
            setShowSummaryDialog(true);
          }}
          data-testid={`button-summary-${project.id}`}
        >
          <BarChart3 className="w-4 h-4 mr-1" />
          Summary
        </Button>
        {project.status === "active" && (
          <Button
            variant="default"
            size="sm"
            onClick={() => {
              setSelectedProject(project);
              completionForm.reset({ feedback: "", selfReflection: "", skillsLearned: "", rating: 5 });
              setShowCompleteDialog(true);
            }}
            data-testid={`button-complete-${project.id}`}
          >
            <CheckCircle2 className="w-4 h-4 mr-1" />
            Complete
          </Button>
        )}
        {project.status === "completed" && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => archiveMutation.mutate(project.id)}
            disabled={archiveMutation.isPending}
            data-testid={`button-archive-${project.id}`}
          >
            {archiveMutation.isPending ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Archive className="w-4 h-4 mr-1" />}
            Archive
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          className="text-destructive hover:text-destructive"
          onClick={() => {
            if (confirm("Are you sure you want to delete this project? All related data will be lost.")) {
              deleteMutation.mutate(project.id);
            }
          }}
          disabled={deleteMutation.isPending}
          data-testid={`button-delete-${project.id}`}
        >
          {deleteMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
        </Button>
      </CardFooter>
    </Card>
  );

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6 lg:p-8 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">My Internships</h1>
            <p className="text-muted-foreground mt-1">Manage your internship projects and track your progress</p>
          </div>
          <Button onClick={() => setShowNewDialog(true)} data-testid="button-new-project">
            <Plus className="w-4 h-4 mr-2" />
            New Internship
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="active" data-testid="tab-active">
              Active ({activeProjects.length})
            </TabsTrigger>
            <TabsTrigger value="completed" data-testid="tab-completed">
              Completed ({completedProjects.length})
            </TabsTrigger>
            <TabsTrigger value="archived" data-testid="tab-archived">
              Archived ({archivedProjects.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="active">
            {activeProjects.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Building2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Active Internships</h3>
                  <p className="text-muted-foreground mb-4">Start by creating your first internship project.</p>
                  <Button onClick={() => setShowNewDialog(true)} data-testid="button-new-project-empty">
                    <Plus className="w-4 h-4 mr-2" />
                    New Internship
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">{activeProjects.map(renderProjectCard)}</div>
            )}
          </TabsContent>

          <TabsContent value="completed">
            {completedProjects.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Completed Internships</h3>
                  <p className="text-muted-foreground">Completed internships will appear here.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">{completedProjects.map(renderProjectCard)}</div>
            )}
          </TabsContent>

          <TabsContent value="archived">
            {archivedProjects.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Archive className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Archived Internships</h3>
                  <p className="text-muted-foreground">Archived internships will appear here.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">{archivedProjects.map(renderProjectCard)}</div>
            )}
          </TabsContent>
        </Tabs>

        <Dialog open={showNewDialog} onOpenChange={setShowNewDialog}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>New Internship</DialogTitle>
              <DialogDescription>Create a new internship project with company details.</DialogDescription>
            </DialogHeader>
            <Form {...newProjectForm}>
              <form onSubmit={newProjectForm.handleSubmit(handleNewProjectSubmit)} className="space-y-4">
                <FormField
                  control={newProjectForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Internship Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Construction Site Assistant" {...field} data-testid="input-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={newProjectForm.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., ABC Construction Ltd." {...field} data-testid="input-company" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={newProjectForm.control}
                  name="constructionSite"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Construction Site (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., New Office Building, Hauptstraße 25" {...field} data-testid="input-construction-site" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={newProjectForm.control}
                  name="companyAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Address (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Musterstraße 123, 12345 Berlin" {...field} data-testid="input-company-address" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={newProjectForm.control}
                    name="companyPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="+49 123 456789" {...field} data-testid="input-company-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={newProjectForm.control}
                    name="companyEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email (optional)</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="info@company.de" {...field} data-testid="input-company-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={newProjectForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City / Location (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Berlin, Germany" {...field} data-testid="input-location" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={newProjectForm.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-start-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={newProjectForm.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date (optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-end-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowNewDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createMutation.isPending} data-testid="button-create-project">
                    {createMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Create Internship
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <Dialog open={showCompleteDialog} onOpenChange={setShowCompleteDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Complete Internship</DialogTitle>
              <DialogDescription>
                Reflect on your internship experience at {selectedProject?.company}.
              </DialogDescription>
            </DialogHeader>
            <Form {...completionForm}>
              <form onSubmit={completionForm.handleSubmit(handleCompleteSubmit)} className="space-y-4">
                <FormField
                  control={completionForm.control}
                  name="feedback"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Overall Feedback</FormLabel>
                      <FormControl>
                        <Textarea placeholder="How was your overall experience?" {...field} data-testid="input-feedback" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={completionForm.control}
                  name="selfReflection"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Self Reflection</FormLabel>
                      <FormControl>
                        <Textarea placeholder="What did you learn about yourself?" {...field} data-testid="input-self-reflection" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={completionForm.control}
                  name="skillsLearned"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Skills Learned</FormLabel>
                      <FormControl>
                        <Textarea placeholder="What new skills did you develop?" {...field} data-testid="input-skills-learned" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={completionForm.control}
                  name="rating"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Rating</FormLabel>
                      <FormControl>
                        <div className="flex gap-2 mt-2">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              type="button"
                              onClick={() => field.onChange(star)}
                              className="focus:outline-none"
                              data-testid={`button-rating-${star}`}
                            >
                              <Star
                                className={`w-8 h-8 transition-colors ${
                                  star <= field.value ? "fill-primary text-primary" : "text-muted-foreground"
                                }`}
                              />
                            </button>
                          ))}
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowCompleteDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={completeMutation.isPending} data-testid="button-submit-completion">
                    {completeMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Complete Internship
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        <Dialog open={showSummaryDialog} onOpenChange={setShowSummaryDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Project Summary</DialogTitle>
              <DialogDescription>
                Overview of all logged data for {selectedProject?.title}
              </DialogDescription>
            </DialogHeader>
            {summaryLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : summaryData ? (
              <div className="space-y-4">
                <Card>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10">
                          <Clock className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{(summaryData as any).summary?.totalHours || 0}</p>
                          <p className="text-xs text-muted-foreground">Total Hours</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10">
                          <Calendar className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{(summaryData as any).summary?.timeEntries || 0}</p>
                          <p className="text-xs text-muted-foreground">Work Days</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10">
                          <ListTodo className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">
                            {(summaryData as any).summary?.completedTodos || 0}/{(summaryData as any).summary?.todos || 0}
                          </p>
                          <p className="text-xs text-muted-foreground">Tasks Completed</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10">
                          <BookOpen className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{(summaryData as any).summary?.dailyLogs || 0}</p>
                          <p className="text-xs text-muted-foreground">Daily Logs</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10">
                          <Languages className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold">{(summaryData as any).summary?.vocabulary || 0}</p>
                          <p className="text-xs text-muted-foreground">Vocabulary Terms</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {selectedProject?.feedback && (
                  <div>
                    <h4 className="font-semibold mb-2">Feedback</h4>
                    <p className="text-sm text-muted-foreground">{selectedProject.feedback}</p>
                  </div>
                )}
                {selectedProject?.selfReflection && (
                  <div>
                    <h4 className="font-semibold mb-2">Self Reflection</h4>
                    <p className="text-sm text-muted-foreground">{selectedProject.selfReflection}</p>
                  </div>
                )}
                {selectedProject?.skillsLearned && (
                  <div>
                    <h4 className="font-semibold mb-2">Skills Learned</h4>
                    <p className="text-sm text-muted-foreground">{selectedProject.skillsLearned}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No summary data available.</p>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSummaryDialog(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Internship</DialogTitle>
              <DialogDescription>Update your internship and company details.</DialogDescription>
            </DialogHeader>
            <Form {...editProjectForm}>
              <form onSubmit={editProjectForm.handleSubmit(handleEditProjectSubmit)} className="space-y-4">
                <FormField
                  control={editProjectForm.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Internship Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Construction Site Assistant" {...field} data-testid="input-edit-title" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editProjectForm.control}
                  name="company"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., ABC Construction Ltd." {...field} data-testid="input-edit-company" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editProjectForm.control}
                  name="constructionSite"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Construction Site (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., New Office Building, Hauptstraße 25" {...field} data-testid="input-edit-construction-site" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editProjectForm.control}
                  name="companyAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Address (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Musterstraße 123, 12345 Berlin" {...field} data-testid="input-edit-company-address" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editProjectForm.control}
                    name="companyPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone (optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="+49 123 456789" {...field} data-testid="input-edit-company-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editProjectForm.control}
                    name="companyEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email (optional)</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="info@company.de" {...field} data-testid="input-edit-company-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={editProjectForm.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City / Location (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Berlin, Germany" {...field} data-testid="input-edit-location" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editProjectForm.control}
                    name="startDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Start Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-edit-start-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={editProjectForm.control}
                    name="endDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>End Date (optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-edit-end-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setShowEditDialog(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={updateMutation.isPending} data-testid="button-update-project">
                    {updateMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Changes
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
