import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, HardHat, FileText, Search, Building2, Ruler, CheckCircle2 } from "lucide-react";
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
                    INTERNSHIP PORTAL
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
                Civil Engineering Internships
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-6 leading-tight">
                Build Your Future in{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">
                  Civil Engineering
                </span>
              </h1>
              
              <p className="text-lg text-slate-300 mb-8 leading-relaxed max-w-lg">
                Connect with top construction companies and infrastructure firms. 
                Track your applications, manage your internship journey, and launch 
                your engineering career.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link href="/internships">
                    <Button size="lg" className="h-12 px-6" data-testid="button-browse-internships">
                      Browse Internships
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

              {/* Stats */}
              <div className="grid grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-700">
                <div>
                  <p className="text-3xl font-bold text-white">500+</p>
                  <p className="text-sm text-slate-400">Open Positions</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-white">150+</p>
                  <p className="text-sm text-slate-400">Partner Companies</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-white">95%</p>
                  <p className="text-sm text-slate-400">Placement Rate</p>
                </div>
              </div>
            </motion.div>

            {/* Right Side - Floating Cards */}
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
                        <Building2 className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">Structural Engineering Intern</h3>
                        <p className="text-slate-400 text-sm">AECOM - Berlin</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">Full-time</span>
                          <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded">6 months</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-slate-800/80 backdrop-blur border-slate-700 p-6 mt-4 transform -rotate-2 hover:rotate-0 transition-transform duration-300">
                  <CardContent className="p-0">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center">
                        <Ruler className="w-6 h-6 text-amber-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">Geotechnical Intern</h3>
                        <p className="text-slate-400 text-sm">WSP - Munich</p>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs bg-green-500/20 text-green-400 px-2 py-1 rounded">Part-time</span>
                          <span className="text-xs bg-amber-500/20 text-amber-400 px-2 py-1 rounded">3 months</span>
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
              Everything You Need for Your Internship Journey
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              Our platform helps civil engineering students find, apply, and manage their internships efficiently.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Search,
                title: "Find Opportunities",
                description: "Browse curated internship listings from verified engineering firms, construction companies, and government agencies.",
                color: "blue"
              },
              {
                icon: FileText,
                title: "Track Applications",
                description: "Manage all your applications in one place with our intuitive Kanban board. Never miss a deadline or follow-up.",
                color: "green"
              },
              {
                icon: HardHat,
                title: "Industry Focus",
                description: "Designed specifically for civil engineering disciplines: Structural, Geotechnical, Transportation, and Water Resources.",
                color: "amber"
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
                    <div className={`w-12 h-12 rounded-lg bg-${feature.color}-500/20 flex items-center justify-center mb-4`}>
                      <feature.icon className={`w-6 h-6 text-${feature.color}-400`} />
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
              Get started in three simple steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Create Your Profile",
                description: "Sign up and complete your profile with your university, study program, and internship requirements."
              },
              {
                step: "02",
                title: "Browse & Apply",
                description: "Explore internship opportunities and submit applications directly through our platform."
              },
              {
                step: "03",
                title: "Track Progress",
                description: "Monitor your applications, receive updates, and manage your internship journey all in one place."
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
              Ready to Start Your Engineering Career?
            </h2>
            <p className="text-white/90 text-lg mb-8 max-w-2xl mx-auto">
              Join hundreds of civil engineering students who found their dream internships through our platform.
            </p>
            {user ? (
              <Link href="/internships">
                <Button size="lg" variant="secondary" className="h-12 px-8" data-testid="button-cta-browse">
                  Browse Internships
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
              <span className="font-display font-bold text-white">INTERNSHIP PORTAL</span>
            </div>
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} Internship Portal. Built for civil engineering students.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
