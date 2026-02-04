import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { differenceInDays } from "date-fns";
import { 
  LayoutDashboard, 
  LogOut, 
  Menu,
  Settings,
  Clock,
  ListTodo,
  BookOpen,
  Ruler,
  Languages,
  FolderKanban,
  Building2,
  Timer
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import type { UserProject } from "@shared/schema";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const { data: activeProject } = useQuery<UserProject | null>({
    queryKey: ["/api/projects/active"],
  });

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "My Internships", href: "/projects", icon: FolderKanban },
    { name: "Time Tracking", href: "/time-tracking", icon: Clock },
    { name: "Daily Logbook", href: "/daily-log", icon: BookOpen },
    { name: "Todos", href: "/todos", icon: ListTodo },
    { name: "Vocabulary", href: "/vocabulary", icon: Languages },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full bg-card">
      <div className="p-6 border-b border-border">
        <Link href={activeProject ? "/dashboard" : "/projects"} className="flex items-center gap-3" data-testid="link-logo">
          <div className="w-8 h-8 bg-primary flex items-center justify-center">
            <Ruler className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            {activeProject ? (
              <>
                <h1 className="font-display font-bold text-foreground">
                  {activeProject.company}
                </h1>
                <p className="text-xs text-muted-foreground uppercase tracking-wider">
                  {activeProject.title}
                </p>
              </>
            ) : (
              <>
                <h1 className="font-display font-bold text-foreground">
                  PRAKTIKUM
                </h1>
                <p className="text-xs text-muted-foreground">
                  No internship created yet
                </p>
              </>
            )}
          </div>
        </Link>
      </div>

      <div className="flex-1 px-3 py-6 space-y-1">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href} data-testid={`nav-link-${item.href.replace('/', '')}`}>
              <div
                className={`flex items-center gap-3 px-4 py-3 transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? "bg-primary text-primary-foreground" 
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </div>

      {activeProject?.endDate && (
        <div className="mx-3 mb-3 p-3 bg-primary/10 border border-primary/20" data-testid="countdown-display">
          <div className="flex items-center gap-2 mb-1">
            <Timer className="w-4 h-4 text-primary" />
            <span className="text-xs font-semibold text-primary uppercase tracking-wide">Countdown</span>
          </div>
          {(() => {
            const daysLeft = differenceInDays(new Date(activeProject.endDate), new Date());
            if (daysLeft < 0) {
              return (
                <p className="text-sm text-muted-foreground">
                  Internship ended <span className="font-bold text-foreground">{Math.abs(daysLeft)}</span> days ago
                </p>
              );
            } else if (daysLeft === 0) {
              return (
                <p className="text-sm text-foreground font-semibold">
                  Last day of internship!
                </p>
              );
            } else {
              return (
                <p className="text-sm text-muted-foreground">
                  <span className="text-2xl font-bold text-foreground">{daysLeft}</span> days remaining
                </p>
              );
            }
          })()}
        </div>
      )}

      <div className="p-4 border-t border-border">
        <div className="flex items-center gap-3 p-3 bg-muted mb-3">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} alt="Profile" className="w-10 h-10" />
          ) : (
            <div className="w-10 h-10 bg-secondary flex items-center justify-center text-secondary-foreground font-bold">
              {user?.firstName?.[0] || "U"}
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          className="w-full justify-start text-muted-foreground hover:text-destructive"
          onClick={() => logout()}
          data-testid="button-sign-out"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background blueprint-grid">
      {/* Desktop Sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col">
        <div className="flex flex-col flex-1 border-r border-border">
          <NavContent />
        </div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card/95 backdrop-blur-sm flex items-center justify-between px-4 z-40 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary flex items-center justify-center">
            <Ruler className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <span className="font-display font-bold text-foreground">
              {activeProject?.company || "PRAKTIKUM"}
            </span>
            {!activeProject && (
              <p className="text-xs text-muted-foreground">No internship yet</p>
            )}
          </div>
        </div>
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" data-testid="button-mobile-menu">
              <Menu className="w-5 h-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-64 border-r border-border">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <div className="lg:pl-64">
        <main className="min-h-screen p-6 lg:p-10 pt-20 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}
