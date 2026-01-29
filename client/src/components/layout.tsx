import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { 
  Building2, 
  Briefcase, 
  LayoutDashboard, 
  LogOut, 
  Menu,
  HardHat,
  Settings,
  Clock,
  ListTodo,
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";
import type { CompanySettings } from "@shared/schema";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const { data: companySettings } = useQuery<CompanySettings | null>({
    queryKey: ["/api/company-settings"],
  });

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Internships", href: "/internships", icon: Briefcase },
    { name: "My Applications", href: "/applications", icon: HardHat },
    { name: "Time Tracking", href: "/time-tracking", icon: Clock },
    { name: "Daily Logbook", href: "/daily-log", icon: BookOpen },
    { name: "Todos", href: "/todos", icon: ListTodo },
    { name: "Settings", href: "/settings", icon: Settings },
  ];

  const NavContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-white">
      <div className="p-6 border-b border-slate-800">
        <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity" data-testid="link-logo">
          {companySettings?.logoUrl ? (
            <img src={companySettings.logoUrl} alt="Logo" className="h-10 w-10 object-contain rounded" />
          ) : (
            <Building2 className="w-8 h-8 text-blue-400" />
          )}
          <div>
            <h1 className="text-lg font-bold font-display uppercase tracking-wider text-white">
              {companySettings?.companyName || "Internship"}
            </h1>
            <p className="text-xs text-slate-400">
              {companySettings?.constructionSite || "Civil Engineering"}
            </p>
          </div>
        </Link>
      </div>

      <div className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href} data-testid={`nav-link-${item.href.replace('/', '')}`}>
              <div
                className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer ${
                  isActive 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "text-white" : "text-slate-500"}`} />
                <span className="font-medium">{item.name}</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-slate-800">
        <div className="flex items-center p-3 rounded-lg bg-slate-800/50 mb-3">
          {user?.profileImageUrl ? (
            <img src={user.profileImageUrl} alt="Profile" className="w-10 h-10 rounded-full border-2 border-slate-600" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white">
              {user?.firstName?.[0] || "U"}
            </div>
          )}
          <div className="ml-3 overflow-hidden">
            <p className="text-sm font-medium text-white truncate">{user?.firstName} {user?.lastName}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-950/30 border-slate-700"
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
    <div className="min-h-screen bg-slate-50 flex">
      {/* Desktop Sidebar */}
      <div className="hidden md:block w-72 flex-shrink-0 fixed h-full z-30">
        <NavContent />
      </div>

      {/* Mobile Sidebar */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 flex items-center justify-between px-4 z-40 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          {companySettings?.logoUrl ? (
            <img src={companySettings.logoUrl} alt="Logo" className="h-8 w-8 object-contain rounded" />
          ) : (
            <Building2 className="w-6 h-6 text-blue-400" />
          )}
          <span className="font-display font-bold text-white tracking-wider">
            {companySettings?.companyName || "INTERNSHIP"}
          </span>
        </div>
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white hover:bg-slate-800" data-testid="button-mobile-menu">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-80 border-r-slate-800 bg-slate-900 text-white">
            <NavContent />
          </SheetContent>
        </Sheet>
      </div>

      {/* Main Content */}
      <div className="flex-1 md:ml-72 flex flex-col min-h-screen">
        <main className="flex-1 p-4 md:p-8 pt-20 md:pt-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
