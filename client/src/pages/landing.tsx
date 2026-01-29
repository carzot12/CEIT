import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2, Building2, HardHat, FileText, Search } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import type { CompanySettings } from "@shared/schema";

export default function Landing() {
  const { user } = useAuth();
  const { data: companySettings } = useQuery<CompanySettings | null>({
    queryKey: ["/api/company-settings"],
  });

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-3">
              {companySettings?.logoUrl ? (
                <img src={companySettings.logoUrl} alt="Logo" className="h-10 w-auto object-contain" />
              ) : (
                <Building2 className="w-8 h-8 text-primary" />
              )}
              <span className="font-display font-bold text-xl tracking-wider text-slate-900">
                {companySettings?.companyName || "PRAKTIKUM PORTAL"}
              </span>
            </div>
            <div className="flex items-center gap-4">
              {user ? (
                <Link href="/dashboard">
                  <Button variant="default" className="bg-blue-600 hover:bg-blue-700 text-white font-medium">
                    Go to Dashboard
                  </Button>
                </Link>
              ) : (
                <a href="/api/login">
                  <Button variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50 font-medium" data-testid="button-login">
                    Student Login
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 z-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center"></div>
        <div className="absolute inset-0 z-0 bg-gradient-to-b from-slate-50/80 via-slate-50/90 to-slate-50"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="inline-block py-1 px-3 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-6 tracking-wide uppercase">
                {companySettings?.constructionSite || "Praktikum Bauingenieurwesen"}
              </span>
              <h1 className="text-5xl md:text-7xl font-display font-bold text-slate-900 mb-8 tracking-tight leading-none">
                {companySettings?.companyName ? (
                  <>
                    Willkommen bei <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                      {companySettings.companyName}
                    </span>
                  </>
                ) : (
                  <>
                    Praktikum <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/70">
                      Bauingenieurwesen
                    </span>
                  </>
                )}
              </h1>
              <p className="text-xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed">
                {companySettings?.address || "Das Portal für deine Praktikumszeit - Zeiten erfassen, Berichte erstellen, alles verwalten."}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {user ? (
                   <Link href="/internships">
                    <Button size="lg" className="h-14 px-8 text-lg bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-600/20">
                      View Open Positions
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </Link>
                ) : (
                  <a href="/api/login">
                    <Button size="lg" className="h-14 px-8 text-lg bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-600/20" data-testid="button-start-career">
                      Start Your Career
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Button>
                  </a>
                )}
                
                <Button variant="outline" size="lg" className="h-14 px-8 text-lg border-slate-300 text-slate-700 hover:bg-white hover:border-slate-400">
                  Partner Companies
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <section className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-12">
            {[
              {
                icon: Search,
                title: "Curated Listings",
                description: "Access verified internships from certified engineering firms and government agencies."
              },
              {
                icon: FileText,
                title: "Application Tracking",
                description: "Manage your applications with our Kanban board. Never miss a follow-up or deadline."
              },
              {
                icon: HardHat,
                title: "Industry Focus",
                description: "Designed specifically for civil disciplines: Structural, Geotechnical, Transportation, and Water."
              }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className="group p-8 rounded-2xl bg-slate-50 border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-all duration-300"
              >
                <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center mb-6 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-display font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-20 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-slate-500 font-medium mb-8">TRUSTED BY ENGINEERING LEADERS</p>
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-8 opacity-60 grayscale hover:grayscale-0 transition-all duration-500">
            {/* Using text representation for company logos to be generic but stylized */}
            <span className="text-2xl font-bold font-display text-slate-800">AECOM</span>
            <span className="text-2xl font-bold font-display text-slate-800">JACOBS</span>
            <span className="text-2xl font-bold font-display text-slate-800">ARUP</span>
            <span className="text-2xl font-bold font-display text-slate-800">WSP</span>
            <span className="text-2xl font-bold font-display text-slate-800">STANTEC</span>
          </div>
        </div>
      </section>
    </div>
  );
}
