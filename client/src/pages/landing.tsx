import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, BookOpen, ListTodo, Ruler } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { CompanySettings } from "@shared/schema";
import { Link } from "wouter";

export default function Landing() {
  const { user } = useAuth();
  const { data: companySettings } = useQuery<CompanySettings | null>({
    queryKey: ["/api/company-settings"],
  });

  return (
    <div className="min-h-screen bg-background construction-bg">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/90 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center gap-3">
              {companySettings?.logoUrl ? (
                <img src={companySettings.logoUrl} alt="Logo" className="h-8 w-auto object-contain" />
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-primary flex items-center justify-center">
                    <Ruler className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <span className="font-display font-bold text-lg tracking-tight">
                    PRAKTIKUM
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link href="/dashboard">
                  <Button className="bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-dashboard">
                    Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              ) : (
                <>
                  <a href="/api/login">
                    <Button variant="ghost" data-testid="button-login">
                      Login
                    </Button>
                  </a>
                  <a href="/api/login">
                    <Button className="bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-register">
                      Get Started
                    </Button>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section - Compact */}
      <section className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="max-w-2xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-3">
                Internship Logbook
              </p>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold mb-4 leading-tight">
                Document Your <span className="text-gradient">Journey</span>
              </h1>
              
              <p className="text-lg text-muted-foreground mb-8 max-w-lg leading-relaxed">
                Track your work hours, manage daily tasks, and capture everything 
                you learn throughout your civil engineering internship.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link href="/dashboard">
                    <Button size="lg" className="h-12 px-8 bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-go-dashboard">
                      Go to Dashboard
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <a href="/api/login">
                    <Button size="lg" className="h-12 px-8 bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-get-started">
                      Get Started
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features - Compact */}
      <section className="py-12 bg-card/80 backdrop-blur-sm border-y border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: Clock,
                title: "Time Tracking",
                description: "Log daily hours with automatic overtime calculation"
              },
              {
                icon: ListTodo,
                title: "Task Management",
                description: "Manage tasks with priority levels and due dates"
              },
              {
                icon: BookOpen,
                title: "Daily Logbook",
                description: "Document learning and challenges you face"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-start gap-4 p-4"
              >
                <div className="w-10 h-10 bg-primary flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-5 h-5 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer - Simple */}
      <footer className="py-6 border-t border-border bg-background/80">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary flex items-center justify-center">
                <Ruler className="w-3 h-3 text-primary-foreground" />
              </div>
              <span className="font-display font-bold">PRAKTIKUM LOGBUCH</span>
            </div>
            <p className="text-muted-foreground text-sm">
              © {new Date().getFullYear()} Built for civil engineering students
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
