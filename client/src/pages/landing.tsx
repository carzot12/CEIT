import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, HardHat, Clock, BookOpen, ListTodo, CheckCircle2 } from "lucide-react";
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
    <div className="min-h-screen bg-slate-900 font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              {companySettings?.logoUrl ? (
                <img src={companySettings.logoUrl} alt="Logo" className="h-9 w-auto object-contain" />
              ) : (
                <div className="flex items-center gap-2">
                  <HardHat className="w-8 h-8 text-amber-500" />
                  <span className="font-display font-bold text-lg text-white tracking-wide">
                    PRAKTIKUM LOGBUCH
                  </span>
                </div>
              )}
            </div>
            <div className="flex items-center gap-3">
              {user ? (
                <Link href="/dashboard">
                  <Button data-testid="button-dashboard">
                    Go to Dashboard
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </Link>
              ) : (
                <>
                  <a href="/api/login">
                    <Button variant="ghost" className="text-slate-300 hover:text-white" data-testid="button-login">
                      Login
                    </Button>
                  </a>
                  <a href="/api/login">
                    <Button data-testid="button-register">
                      Register
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section with Construction Background */}
      <div className="relative pt-16 min-h-screen flex items-center">
        {/* Background Image with Dark Overlay */}
        <div 
          className="absolute inset-0 z-0 bg-cover bg-center"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=2070&auto=format&fit=crop')"
          }}
        />
        <div className="absolute inset-0 z-0 bg-gradient-to-r from-slate-900 via-slate-900/95 to-slate-900/80" />
        <div className="absolute inset-0 z-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-900/50" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 py-2 px-4 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-400 text-sm font-medium mb-6">
                <HardHat className="w-4 h-4" />
                Internship Logbook
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-6 leading-tight">
                Document Your{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                  Internship Journey
                </span>
              </h1>
              
              <p className="text-lg text-slate-300 mb-8 leading-relaxed max-w-lg">
                Track your work hours, manage daily tasks, and document your learning experiences 
                throughout your civil engineering internship. Everything in one place.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link href="/dashboard">
                    <Button size="lg" className="h-12 px-6" data-testid="button-go-dashboard">
                      Go to Dashboard
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <a href="/api/login">
                    <Button size="lg" className="h-12 px-6" data-testid="button-get-started">
                      Get Started Free
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </a>
                )}
                <a href="#features">
                  <Button variant="outline" size="lg" className="h-12 px-6 border-slate-600 text-slate-300 hover:bg-slate-800" data-testid="button-learn-more">
                    Learn More
                  </Button>
                </a>
              </div>

              {/* Key Features Preview */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-700">
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-blue-400" />
                  <p className="text-sm text-slate-300">Time Tracking</p>
                </div>
                <div className="flex items-center gap-2">
                  <ListTodo className="w-5 h-5 text-orange-400" />
                  <p className="text-sm text-slate-300">Task Lists</p>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-green-400" />
                  <p className="text-sm text-slate-300">Daily Logbook</p>
                </div>
              </div>
            </motion.div>

            {/* Right Side - Feature Cards */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <Card className="bg-slate-800/80 backdrop-blur border-slate-700 p-6 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                  <CardContent className="p-0">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                        <Clock className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">Time Entry</h3>
                        <p className="text-slate-400 text-sm">Today, 8:00 - 17:00</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">8h worked</span>
                          <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded">1h break</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/80 backdrop-blur border-slate-700 p-6 mt-4 transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                  <CardContent className="p-0">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-green-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">Daily Log</h3>
                        <p className="text-slate-400 text-sm">Learned AutoCAD basics</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-1 rounded">Construction</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-900 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              Everything You Need During Your Internship
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Keep track of your work, document your learning, and stay organized throughout your internship.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Clock,
                title: "Time Tracking",
                description: "Log your daily work hours with start/end times, breaks, and automatic overtime calculation based on an 8-hour workday.",
                color: "blue"
              },
              {
                icon: ListTodo,
                title: "Task Management",
                description: "Create and manage your daily tasks with priority levels and due dates. Stay on top of your responsibilities.",
                color: "orange"
              },
              {
                icon: BookOpen,
                title: "Daily Logbook",
                description: "Document what you learned, challenges you faced, and problems you solved. Build a comprehensive record of your growth.",
                color: "green"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="bg-slate-800/50 border-slate-700 h-full hover:border-slate-600 transition-colors">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${
                      feature.color === 'blue' ? 'bg-blue-500/20' :
                      feature.color === 'orange' ? 'bg-orange-500/20' : 'bg-green-500/20'
                    }`}>
                      <feature.icon className={`w-6 h-6 ${
                        feature.color === 'blue' ? 'text-blue-400' :
                        feature.color === 'orange' ? 'text-orange-400' : 'text-green-400'
                      }`} />
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-2">{feature.title}</h3>
                    <p className="text-slate-400 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-slate-800/50 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
              How It Works
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Start documenting your internship in three simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Create Your Profile",
                description: "Sign up and enter your internship details: company, construction site, supervisor, and duration."
              },
              {
                step: "02",
                title: "Log Your Work",
                description: "Track your daily hours, complete tasks, and document what you learn each day."
              },
              {
                step: "03",
                title: "Review Your Progress",
                description: "View summaries of your work hours, completed tasks, and learning journey."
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
                <div className="text-5xl font-bold text-amber-500/30 mb-4">{item.step}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{item.title}</h3>
                <p className="text-slate-400">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 bg-gradient-to-r from-amber-600 to-orange-600 relative overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6">
              Ready to Start Documenting Your Internship?
            </h2>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
              Create your free account and start tracking your work hours, tasks, and learning experiences today.
            </p>
            {user ? (
              <Link href="/dashboard">
                <Button size="lg" variant="secondary" className="h-12 px-8" data-testid="button-cta-dashboard">
                  Go to Dashboard
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            ) : (
              <a href="/api/login">
                <Button size="lg" variant="secondary" className="h-12 px-8" data-testid="button-cta-signup">
                  Sign Up Now - It's Free
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </a>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-slate-900 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <HardHat className="w-6 h-6 text-amber-500" />
              <span className="font-display font-bold text-white">PRAKTIKUM LOGBUCH</span>
            </div>
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Praktikum Logbuch. Built for civil engineering students.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
