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
    <div className="min-h-screen bg-background blueprint-grid">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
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

      {/* Hero Section - Corporate Grid Layout */}
      <section className="pt-16 min-h-screen">
        <div className="max-w-7xl mx-auto">
          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100vh-4rem)]">
            {/* Left Column */}
            <div className="lg:col-span-7 p-8 lg:p-16 flex flex-col justify-center border-r border-border relative blueprint-sketch">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                {/* Yellow accent shape */}
                <div className="absolute top-8 left-8 w-16 h-16 bg-primary opacity-80" />
                
                <div className="relative z-10">
                  <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-4">
                    Internship Logbook
                  </p>
                  
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold mb-6 leading-none">
                    Document
                    <br />
                    Your
                    <br />
                    <span className="text-gradient">Journey</span>
                  </h1>
                  
                  <p className="text-lg text-muted-foreground mb-10 max-w-md leading-relaxed">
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
                </div>
              </motion.div>
            </div>

            {/* Right Column - Grid Boxes */}
            <div className="lg:col-span-5 grid grid-cols-2 grid-rows-3">
              {/* Box 1 - Feature */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="border-b border-l border-border p-6 flex flex-col justify-end bg-card"
              >
                <Clock className="w-8 h-8 text-primary mb-3" />
                <h3 className="font-display font-bold text-lg">Time Tracking</h3>
                <p className="text-sm text-muted-foreground mt-1">Log daily hours</p>
              </motion.div>

              {/* Box 2 - Accent */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="border-b border-l border-border p-6 bg-primary flex items-center justify-center"
              >
                <div className="text-center">
                  <p className="text-xs uppercase tracking-widest text-primary-foreground/70">Civil</p>
                  <p className="font-display font-bold text-2xl text-primary-foreground">Engineering</p>
                </div>
              </motion.div>

              {/* Box 3 - Feature */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
                className="border-b border-l border-border p-6 flex flex-col justify-end"
              >
                <ListTodo className="w-8 h-8 text-primary mb-3" />
                <h3 className="font-display font-bold text-lg">Task Lists</h3>
                <p className="text-sm text-muted-foreground mt-1">Stay organized</p>
              </motion.div>

              {/* Box 4 - Feature */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="border-b border-l border-border p-6 flex flex-col justify-end bg-card"
              >
                <BookOpen className="w-8 h-8 text-primary mb-3" />
                <h3 className="font-display font-bold text-lg">Daily Logbook</h3>
                <p className="text-sm text-muted-foreground mt-1">Document learning</p>
              </motion.div>

              {/* Box 5 - Year/Info */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="border-b border-l border-border p-6 flex flex-col justify-between"
              >
                <p className="text-xs uppercase tracking-widest text-muted-foreground">Praktikum</p>
                <p className="font-display font-bold text-4xl">2025</p>
              </motion.div>

              {/* Box 6 - CTA */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="border-b border-l border-border p-6 bg-secondary flex flex-col justify-end"
              >
                <Building2 className="w-8 h-8 text-secondary-foreground/70 mb-3" />
                <h3 className="font-display font-bold text-xl text-secondary-foreground">Internship</h3>
                <p className="text-sm text-secondary-foreground/70 mt-1">Logbook</p>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 border-t border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-16">
            <div className="lg:col-span-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-4">
                  Features
                </p>
                <h2 className="text-4xl font-display font-bold mb-6">
                  Everything You Need
                </h2>
                <p className="text-muted-foreground leading-relaxed">
                  Keep track of your work, document your learning, and stay organized 
                  throughout your internship.
                </p>
              </motion.div>
            </div>

            <div className="lg:col-span-8 grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Clock,
                  title: "Time Tracking",
                  description: "Log your daily work hours with start/end times, breaks, and automatic overtime calculation."
                },
                {
                  icon: ListTodo,
                  title: "Task Management",
                  description: "Create and manage your daily tasks with priority levels and due dates."
                },
                {
                  icon: BookOpen,
                  title: "Daily Logbook",
                  description: "Document what you learned, challenges you faced, and problems you solved."
                }
              ].map((feature, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="p-6 bg-card border border-border"
                >
                  <div className="w-12 h-12 bg-primary flex items-center justify-center mb-4">
                    <feature.icon className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <h3 className="font-display font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-widest mb-4">
              Process
            </p>
            <h2 className="text-4xl font-display font-bold">
              How It Works
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-px bg-border">
            {[
              { step: "01", title: "Create Profile", description: "Enter your internship details, company info, and supervisor." },
              { step: "02", title: "Log Daily", description: "Track hours, complete tasks, and document what you learn." },
              { step: "03", title: "Review", description: "View summaries and export your complete internship record." }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="bg-background p-10 text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground font-display font-bold text-2xl mb-6">
                  {item.step}
                </div>
                <h3 className="font-display font-bold text-xl mb-3">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 border-t border-border">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="inline-block w-20 h-20 bg-primary mb-8" />
            <h2 className="text-4xl font-display font-bold mb-6">
              Ready to Start?
            </h2>
            <p className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto">
              Create your free account and start documenting your internship journey today.
            </p>
            {user ? (
              <Link href="/dashboard">
                <Button size="lg" className="h-14 px-10 text-lg bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-cta-dashboard">
                  Go to Dashboard
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            ) : (
              <a href="/api/login">
                <Button size="lg" className="h-14 px-10 text-lg bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-cta-signup">
                  Get Started Free
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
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
