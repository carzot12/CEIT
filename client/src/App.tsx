import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import InternshipsPage from "@/pages/internships";
import InternshipDetailPage from "@/pages/internship-detail";
import ApplicationsPage from "@/pages/applications";
import SettingsPage from "@/pages/settings";
import OnboardingPage from "@/pages/onboarding";
import TimeTrackingPage from "@/pages/time-tracking";
import TodosPage from "@/pages/todos";
import DailyLogPage from "@/pages/daily-log";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    window.location.href = "/api/login";
    return null;
  }

  // Check if user has completed onboarding
  if (!user.profileCompleted) {
    return <OnboardingPage />;
  }

  return <Component />;
}

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <Switch>
      {/* Root Route - show landing for unauthenticated, onboarding for new users, dashboard for existing */}
      <Route path="/">
        {user ? (user.profileCompleted ? <Dashboard /> : <OnboardingPage />) : <Landing />}
      </Route>

      {/* Protected Routes */}
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/internships">
        <ProtectedRoute component={InternshipsPage} />
      </Route>
      <Route path="/internships/:id">
        <ProtectedRoute component={InternshipDetailPage} />
      </Route>
      <Route path="/applications">
        <ProtectedRoute component={ApplicationsPage} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={SettingsPage} />
      </Route>
      <Route path="/time-tracking">
        <ProtectedRoute component={TimeTrackingPage} />
      </Route>
      <Route path="/todos">
        <ProtectedRoute component={TodosPage} />
      </Route>
      <Route path="/daily-log">
        <ProtectedRoute component={DailyLogPage} />
      </Route>

      {/* Fallback */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
