import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Loader2, ArrowRight, Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function OnboardingPage() {
  const { toast } = useToast();
  const { t, language, setLanguage } = useI18n();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    university: "",
    studyProgram: "",
  });

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "de" : "en");
  };

  const completeOnboardingMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await apiRequest("PUT", "/api/user/profile", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: t("profileCompleted"), description: t("welcomeMessage") });
      window.location.href = "/dashboard";
    },
    onError: () => {
      toast({ title: "Error", description: t("errorSaveProfile"), variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName) {
      toast({ title: t("missingInfo"), description: t("enterNames"), variant: "destructive" });
      return;
    }
    completeOnboardingMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-slate-200 dark:border-slate-700">
        <CardHeader className="text-center pb-2">
          <div className="flex justify-end mb-2">
            <Button
              variant="outline"
              size="sm"
              onClick={toggleLanguage}
              data-testid="button-onboarding-language-toggle"
            >
              <Globe className="w-4 h-4 mr-2" />
              {language === "en" ? "DE" : "EN"}
            </Button>
          </div>
          <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-display">{t("welcomeToLogbook")}</CardTitle>
          <CardDescription className="text-base">
            {t("tellUsAboutYourself")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">{t("firstName")} *</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  placeholder={language === "en" ? "John" : "Max"}
                  required
                  data-testid="input-first-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">{t("lastName")} *</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  placeholder={language === "en" ? "Doe" : "Mustermann"}
                  required
                  data-testid="input-last-name"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="university">{t("universitySchool")}</Label>
                <Input
                  id="university"
                  value={formData.university}
                  onChange={(e) => setFormData({ ...formData, university: e.target.value })}
                  placeholder={language === "en" ? "e.g. TU Berlin" : "z.B. TU Berlin"}
                  data-testid="input-university"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="studyProgram">{t("studyProgram")}</Label>
                <Input
                  id="studyProgram"
                  value={formData.studyProgram}
                  onChange={(e) => setFormData({ ...formData, studyProgram: e.target.value })}
                  placeholder={language === "en" ? "e.g. Civil Engineering" : "z.B. Bauingenieurwesen"}
                  data-testid="input-study-program"
                />
              </div>
            </div>

            <p className="text-sm text-muted-foreground text-center">
              {t("addInternshipAfter")}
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
              {t("getStarted")}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
