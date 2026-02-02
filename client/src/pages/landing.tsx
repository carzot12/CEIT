import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Clock, BookOpen, ListTodo, Sparkles, Check } from "lucide-react";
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

  const features = [
    {
      icon: Clock,
      title: "Time Tracking",
      description: "Log work hours with automatic overtime calculation",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: ListTodo,
      title: "Task Management",
      description: "Organize daily tasks with priorities and due dates",
      color: "from-orange-500 to-pink-500"
    },
    {
      icon: BookOpen,
      title: "Daily Logbook",
      description: "Document learning experiences and challenges",
      color: "from-violet-500 to-purple-500"
    }
  ];

  return (
    <div className="min-h-screen bg-background overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              {companySettings?.logoUrl ? (
                <img src={companySettings.logoUrl} alt="Logo" className="h-9 w-auto object-contain rounded-xl" />
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <span className="font-bold text-lg">
                    Praktikum Logbuch
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link href="/dashboard">
                  <Button data-testid="button-dashboard">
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
                    <Button className="gradient-primary border-0" data-testid="button-register">
                      Get Started
                    </Button>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-32">
        {/* Background Mesh Gradient */}
        <div className="absolute inset-0 gradient-mesh opacity-60" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center gap-2 py-2 px-4 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8">
                <Sparkles className="w-4 h-4" />
                Made for Civil Engineering Students
              </div>
              
              <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight">
                Your Internship
                <span className="text-gradient block">Journey, Documented</span>
              </h1>
              
              <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                Track your work hours, manage daily tasks, and capture everything you learn. 
                Build a comprehensive record of your growth.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {user ? (
                  <Link href="/dashboard">
                    <Button size="lg" className="h-14 px-8 text-lg gradient-primary border-0 shadow-lg shadow-primary/30" data-testid="button-go-dashboard">
                      Go to Dashboard
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <a href="/api/login">
                    <Button size="lg" className="h-14 px-8 text-lg gradient-primary border-0 shadow-lg shadow-primary/30" data-testid="button-get-started">
                      Start Free Today
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </a>
                )}
              </div>
            </motion.div>

            {/* Feature Cards Preview */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mt-20 grid md:grid-cols-3 gap-6"
            >
              {features.map((feature, idx) => (
                <Card key={idx} className="group border-border/50 bg-card/50 backdrop-blur hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-extrabold mb-4">
              Simple & Powerful
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Everything you need to document your internship experience
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Create Profile",
                description: "Enter your internship details, company info, and supervisor."
              },
              {
                step: "2", 
                title: "Log Daily",
                description: "Track hours, complete tasks, and document what you learn."
              },
              {
                step: "3",
                title: "Review Progress",
                description: "View summaries and export your complete internship record."
              }
            ].map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-2xl gradient-primary text-white text-2xl font-bold flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/30">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-extrabold mb-6">
                Focus on Learning,
                <span className="text-gradient block">Not Paperwork</span>
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                Our intuitive interface makes it easy to keep track of everything during your internship.
              </p>
              <ul className="space-y-4">
                {[
                  "Automatic overtime calculation (8h standard)",
                  "Priority-based task management",
                  "Document challenges and solutions",
                  "Weekly and monthly summaries"
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="absolute inset-0 gradient-mesh rounded-3xl opacity-30" />
              <Card className="relative border-border/50 overflow-hidden">
                <CardContent className="p-8">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
                          <Clock className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold">Today's Hours</p>
                          <p className="text-sm text-muted-foreground">8:00 - 17:00</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-gradient">8h</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-pink-500 flex items-center justify-center">
                          <ListTodo className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold">Active Tasks</p>
                          <p className="text-sm text-muted-foreground">3 remaining</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold">3</span>
                    </div>
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-500 flex items-center justify-center">
                          <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="font-semibold">Log Entries</p>
                          <p className="text-sm text-muted-foreground">This week</p>
                        </div>
                      </div>
                      <span className="text-2xl font-bold">5</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Card className="gradient-primary border-0 overflow-hidden">
              <CardContent className="p-12">
                <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
                  Ready to Start?
                </h2>
                <p className="text-white/80 text-lg mb-8 max-w-xl mx-auto">
                  Create your free account and start documenting your internship journey today.
                </p>
                {user ? (
                  <Link href="/dashboard">
                    <Button size="lg" variant="secondary" className="h-14 px-8 text-lg" data-testid="button-cta-dashboard">
                      Go to Dashboard
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <a href="/api/login">
                    <Button size="lg" variant="secondary" className="h-14 px-8 text-lg" data-testid="button-cta-signup">
                      Get Started Free
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </a>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                <BookOpen className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold">Praktikum Logbuch</span>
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
