import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { 
  Plus, 
  Building2, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Archive, 
  Trash2,
  BarChart3,
  BookOpen,
  ListTodo,
  Languages,
  Star
} from "lucide-react";
import type { UserProject } from "@shared/schema";

export default function ProjectsPage() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("active");
  const [showNewDialog, setShowNewDialog] = useState(false);
  const [showCompleteDialog, setShowCompleteDialog] = useState(false);
  const [showSummaryDialog, setShowSummaryDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState<UserProject | null>(null);

  const [newProject, setNewProject] = useState({
    title: "",
    company: "",
    location: "",
    startDate: "",
  });

  const [completionData, setCompletionData] = useState({
    feedback: "",
    selfReflection: "",
    skillsLearned: "",
    rating: 5,
  });

  const { data: projects = [], isLoading } = useQuery<UserProject[]>({
    queryKey: ["/api/projects"],
  });

  const { data: summaryData } = useQuery({
    queryKey: ["/api/projects", selectedProject?.id, "summary"],
    enabled: !!selectedProject,
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof newProject) => {
      return await apiRequest("POST", "/api/projects", {
        ...data,
        startDate: new Date(data.startDate),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setShowNewDialog(false);
      setNewProject({ title: "", company: "", location: "", startDate: "" });
      toast({ title: "Project created", description: "Your new internship has been added." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create project.", variant: "destructive" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: typeof completionData }) => {
      return await apiRequest("POST", `/api/projects/${id}/complete`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      setShowCompleteDialog(false);
      setSelectedProject(null);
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
      toast({ title: "Project archived" });
    },
  });

  const activeProjects = projects.filter((p) => p.status === "active");
  const completedProjects = projects.filter((p) => p.status === "completed");
  const archivedProjects = projects.filter((p) => p.status === "archived");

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
          <Badge variant={project.status === "active" ? "default" : project.status === "completed" ? "secondary" : "outline"}>
            {project.status}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {project.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            {project.location}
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
            data-testid={`button-archive-${project.id}`}
          >
            <Archive className="w-4 h-4 mr-1" />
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
          data-testid={`button-delete-${project.id}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </CardFooter>
    </Card>
  );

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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Internship</DialogTitle>
              <DialogDescription>Create a new internship project to track your work.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Internship Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Construction Site Assistant"
                  value={newProject.title}
                  onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  data-testid="input-title"
                />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  placeholder="e.g., ABC Construction Ltd."
                  value={newProject.company}
                  onChange={(e) => setNewProject({ ...newProject, company: e.target.value })}
                  data-testid="input-company"
                />
              </div>
              <div>
                <Label htmlFor="location">Location (optional)</Label>
                <Input
                  id="location"
                  placeholder="e.g., Berlin, Germany"
                  value={newProject.location}
                  onChange={(e) => setNewProject({ ...newProject, location: e.target.value })}
                  data-testid="input-location"
                />
              </div>
              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={newProject.startDate}
                  onChange={(e) => setNewProject({ ...newProject, startDate: e.target.value })}
                  data-testid="input-start-date"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowNewDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => createMutation.mutate(newProject)}
                disabled={!newProject.title || !newProject.company || !newProject.startDate || createMutation.isPending}
                data-testid="button-create-project"
              >
                Create Internship
              </Button>
            </DialogFooter>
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
            <div className="space-y-4">
              <div>
                <Label htmlFor="feedback">Overall Feedback</Label>
                <Textarea
                  id="feedback"
                  placeholder="How was your overall experience?"
                  value={completionData.feedback}
                  onChange={(e) => setCompletionData({ ...completionData, feedback: e.target.value })}
                  data-testid="input-feedback"
                />
              </div>
              <div>
                <Label htmlFor="selfReflection">Self Reflection</Label>
                <Textarea
                  id="selfReflection"
                  placeholder="What did you learn about yourself?"
                  value={completionData.selfReflection}
                  onChange={(e) => setCompletionData({ ...completionData, selfReflection: e.target.value })}
                  data-testid="input-self-reflection"
                />
              </div>
              <div>
                <Label htmlFor="skillsLearned">Skills Learned</Label>
                <Textarea
                  id="skillsLearned"
                  placeholder="What new skills did you develop?"
                  value={completionData.skillsLearned}
                  onChange={(e) => setCompletionData({ ...completionData, skillsLearned: e.target.value })}
                  data-testid="input-skills-learned"
                />
              </div>
              <div>
                <Label>Rating</Label>
                <div className="flex gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setCompletionData({ ...completionData, rating: star })}
                      className="focus:outline-none"
                      data-testid={`button-rating-${star}`}
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          star <= completionData.rating ? "fill-primary text-primary" : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCompleteDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (selectedProject) {
                    completeMutation.mutate({ id: selectedProject.id, data: completionData });
                  }
                }}
                disabled={completeMutation.isPending}
                data-testid="button-submit-completion"
              >
                Complete Internship
              </Button>
            </DialogFooter>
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
            {summaryData ? (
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
                <p className="text-muted-foreground">Loading summary...</p>
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowSummaryDialog(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
