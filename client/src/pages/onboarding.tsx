import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, GraduationCap, Loader2, ArrowRight } from "lucide-react";

export default function OnboardingPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    university: "",
    studyProgram: "",
    internshipStart: "",
    internshipEnd: "",
    supervisor: "",
  });

  const completeOnboardingMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("PUT", "/api/user/profile", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile completed!", description: "Welcome to the Internship Portal." });
      window.location.href = "/dashboard";
    },
    onError: () => {
      toast({ title: "Error", description: "Could not save your profile.", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName) {
      toast({ title: "Missing information", description: "Please enter your first and last name.", variant: "destructive" });
      return;
    }
    completeOnboardingMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-xl border-slate-200">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-blue-600" />
          </div>
          <CardTitle className="text-2xl font-display">Welcome to the Internship Portal</CardTitle>
          <CardDescription className="text-base">
            Please complete your profile to get started with tracking your internship.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder="John"
                  required
                  data-testid="input-first-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder="Doe"
                  required
                  data-testid="input-last-name"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="university">University / School</Label>
                <Input
                  id="university"
                  value={formData.university}
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  placeholder="e.g. MIT"
                  data-testid="input-university"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="studyProgram">Study Program</Label>
                <Input
                  id="studyProgram"
                  value={formData.studyProgram}
                  onChange={(e) => setFormData({ ...formData, studyProgram: e.target.value })}
                  placeholder="e.g. Civil Engineering"
                  data-testid="input-study-program"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="internshipStart">Internship Start Date</Label>
                <Input
                  id="internshipStart"
                  type="date"
                  value={formData.internshipStart}
                  onChange={(e) => setFormData({ ...formData, internshipStart: e.target.value })}
                  data-testid="input-internship-start"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="internshipEnd">Internship End Date</Label>
                <Input
                  id="internshipEnd"
                  type="date"
                  value={formData.internshipEnd}
                  onChange={(e) => setFormData({ ...formData, internshipEnd: e.target.value })}
                  data-testid="input-internship-end"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="supervisor">Supervisor Name</Label>
              <Input
                id="supervisor"
                value={formData.supervisor}
                onChange={(e) => setFormData({ ...formData, supervisor: e.target.value })}
                placeholder="e.g. Dr. Smith"
                data-testid="input-supervisor"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={completeOnboardingMutation.isPending}
              data-testid="button-complete-onboarding"
            >
              {completeOnboardingMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <ArrowRight className="h-4 w-4 mr-2" />
              )}
              Get Started
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
