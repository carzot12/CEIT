import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { differenceInDays } from "date-fns";
import { useI18n } from "@/lib/i18n";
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
  Timer,
  Globe
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import type { UserProject } from "@shared/schema";
import { WelcomeModal } from "./welcome-modal";
import { FarewellModal } from "./farewell-modal";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const { language, setLanguage, t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [showFarewellModal, setShowFarewellModal] = useState(false);
  const { data: activeProject } = useQuery<UserProject | null>({
    queryKey: ["/api/projects/active"],
  });

  const handleLogoutClick = () => {
    setShowFarewellModal(true);
  };

  const handleConfirmLogout = () => {
    setShowFarewellModal(false);
    logout();
  };

  const navigation = [
    { name: t("dashboard"), href: "/dashboard", icon: LayoutDashboard },
    { name: t("myInternships"), href: "/projects", icon: FolderKanban },
    { name: t("timeTracking"), href: "/time-tracking", icon: Clock },
    { name: t("dailyLogbook"), href: "/daily-log", icon: BookOpen },
    { name: t("todos"), href: "/todos", icon: ListTodo },
    { name: t("vocabulary"), href: "/vocabulary", icon: Languages },
    { name: t("settings"), href: "/settings", icon: Settings },
  ];

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "de" : "en");
  };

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
                  {language === "en" ? "Internship" : "PRAKTIKUM"}
                </h1>
                <p className="text-xs text-muted-foreground">
                  {t("noInternshipYet")}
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
            <span className="text-xs font-semibold text-primary uppercase tracking-wide">{t("countdown")}</span>
          </div>
          {(() => {
            const daysLeft = differenceInDays(new Date(activeProject.endDate), new Date());
            if (daysLeft < 0) {
              return (
                <p className="text-sm text-muted-foreground">
                  {t("internshipEnded")} <span className="font-bold text-foreground">{Math.abs(daysLeft)}</span> {t("daysAgo")}
                </p>
              );
            } else if (daysLeft === 0) {
              return (
                <p className="text-sm text-foreground font-semibold">
                  {t("lastDay")}
                </p>
              );
            } else {
              return (
                <p className="text-sm text-muted-foreground">
                  <span className="text-2xl font-bold text-foreground">{daysLeft}</span> {t("daysRemaining")}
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
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className="flex-1"
            onClick={toggleLanguage}
            data-testid="button-language-toggle"
          >
            <Globe className="w-4 h-4 mr-2" />
            {language === "en" ? "DE" : "EN"}
          </Button>
          <Button 
            variant="ghost" 
            size="sm"
            className="flex-1 text-muted-foreground hover:text-destructive"
            onClick={handleLogoutClick}
            data-testid="button-sign-out"
          >
            <LogOut className="w-4 h-4 mr-2" />
            {t("signOut")}
          </Button>
        </div>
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
              {activeProject?.company || (language === "en" ? "Internship" : "PRAKTIKUM")}
            </span>
            {!activeProject && (
              <p className="text-xs text-muted-foreground">{t("noInternshipYet")}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={toggleLanguage}
            data-testid="button-mobile-language-toggle"
          >
            <span className="text-xs font-bold">{language === "en" ? "DE" : "EN"}</span>
          </Button>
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
      </div>

      {/* Main Content */}
      <div className="lg:pl-64">
        <main className="min-h-screen p-6 lg:p-10 pt-20 lg:pt-10">
          {children}
        </main>
      </div>

      {/* Welcome Modal */}
      <WelcomeModal userName={user?.firstName || undefined} />

      {/* Farewell Modal */}
      <FarewellModal 
        isOpen={showFarewellModal}
        onClose={() => setShowFarewellModal(false)}
        onConfirmLogout={handleConfirmLogout}
      />
    </div>
  );
}
