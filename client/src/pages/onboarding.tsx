import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Loader2, ArrowRight } from "lucide-react";

export default function OnboardingPage() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    university: "",
    studyProgram: "",
  });

  const completeOnboardingMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("PUT", "/api/user/profile", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile completed!", description: "Welcome to the Internship Logbook." });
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
      <Card className="w-full max-w-lg shadow-xl border-slate-200">
        <CardHeader className="text-center pb-2">
          <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-display">Welcome to the Internship Logbook</CardTitle>
          <CardDescription className="text-base">
            Please tell us a bit about yourself to get started.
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
                  placeholder="e.g. TU Berlin"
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

            <p className="text-sm text-muted-foreground text-center">
              You can add your internship details after registration.
            </p>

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
