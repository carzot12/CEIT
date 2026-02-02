import { Button } from "@/components/ui/button";
import { ArrowRight, Clock, BookOpen, ListTodo, Ruler, Building2 } from "lucide-react";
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

      {/* Hero Section with Grid */}
      <section className="pt-14">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[50vh]">
            {/* Left Column - Text */}
            <div className="lg:col-span-7 p-6 lg:p-12 flex flex-col justify-center border-r border-border relative">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <div className="absolute top-6 left-6 w-12 h-12 bg-primary opacity-80" />
                
                <div className="relative z-10">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-3">
                    Internship Logbook
                  </p>
                  
                  <h1 className="font-display font-bold mb-4 leading-none">
                    <span className="text-4xl md:text-5xl block">Document Your</span>
                    <span className="text-gradient block text-6xl md:text-[6.5rem] tracking-[0.12em]" style={{ fontFamily: "'Bebas Neue', sans-serif" }}>JOURNEY</span>
                  </h1>
                  
                  <p className="text-base text-muted-foreground mb-6 max-w-md leading-relaxed">
                    Track your work hours, manage daily tasks, and capture everything 
                    you learn throughout your civil engineering internship.
                  </p>
                  
                  <div className="flex gap-4">
                    {user ? (
                      <Link href="/dashboard">
                        <Button size="lg" className="h-11 px-6 bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-go-dashboard">
                          Go to Dashboard
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    ) : (
                      <a href="/api/login">
                        <Button size="lg" className="h-11 px-6 bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-get-started">
                          Get Started
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </a>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Column - Feature Boxes */}
            <div className="lg:col-span-5 grid grid-cols-2 grid-rows-2">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="border-b border-l border-border p-5 flex flex-col justify-end bg-card/80"
              >
                <Clock className="w-7 h-7 text-primary mb-2" />
                <h3 className="font-display font-bold">Time Tracking</h3>
                <p className="text-xs text-muted-foreground mt-1">Log daily hours</p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="border-b border-l border-border p-5 bg-primary flex items-center justify-center"
              >
                <div className="text-center">
                  <p className="font-display font-bold text-xl text-primary-foreground">And Much</p>
                  <p className="font-display font-bold text-xl text-primary-foreground">More...</p>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="border-b border-l border-border p-5 flex flex-col justify-end"
              >
                <ListTodo className="w-7 h-7 text-primary mb-2" />
                <h3 className="font-display font-bold">Task Lists</h3>
                <p className="text-xs text-muted-foreground mt-1">Stay organized</p>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="border-b border-l border-border p-5 flex flex-col justify-end bg-card/80"
              >
                <BookOpen className="w-7 h-7 text-primary mb-2" />
                <h3 className="font-display font-bold">Daily Logbook</h3>
                <p className="text-xs text-muted-foreground mt-1">Document learning</p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 bg-card/90 backdrop-blur-sm border-y border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-2">
              Process
            </p>
            <h2 className="text-2xl font-display font-bold">
              How It Works
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { step: "01", title: "Create Profile", description: "Enter your internship details and company info" },
              { step: "02", title: "Log Daily", description: "Track hours, tasks, and document what you learn" },
              { step: "03", title: "Review", description: "View summaries and export your record" }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="flex items-start gap-4 p-4"
              >
                <div className="w-12 h-12 bg-primary text-primary-foreground font-display font-bold text-lg flex items-center justify-center flex-shrink-0">
                  {item.step}
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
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
