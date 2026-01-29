import { useAuth } from "@/hooks/use-auth";
import { useApplications } from "@/hooks/use-applications";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, CheckCircle, Clock, XCircle, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: applications, isLoading } = useApplications();

  // Calculate stats
  const stats = [
    {
      title: "Total Applications",
      value: applications?.length || 0,
      icon: Briefcase,
      color: "text-blue-600",
      bg: "bg-blue-100"
    },
    {
      title: "Interviewing",
      value: applications?.filter(a => a.status === 'interviewing').length || 0,
      icon: Clock,
      color: "text-orange-600",
      bg: "bg-orange-100"
    },
    {
      title: "Offers Received",
      value: applications?.filter(a => a.status === 'offer').length || 0,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-100"
    },
    {
      title: "Rejected",
      value: applications?.filter(a => a.status === 'rejected').length || 0,
      icon: XCircle,
      color: "text-red-600",
      bg: "bg-red-100"
    }
  ];

  if (!user) return null;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900">Welcome back, {user.firstName}</h1>
            <p className="text-slate-500 mt-1">Here's an overview of your internship search progress.</p>
          </div>
          <Link href="/internships">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20">
              Browse New Internships
              <ArrowUpRight className="ml-2 w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-500 uppercase tracking-wide">
                    {stat.title}
                  </CardTitle>
                  <div className={`p-2 rounded-lg ${stat.bg}`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16" />
                  ) : (
                    <div className="text-3xl font-bold font-display text-slate-900">{stat.value}</div>
                  )}
                  <p className="text-xs text-slate-400 mt-1">Updated just now</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Activity / Applications */}
          <Card className="col-span-1 lg:col-span-2 border-slate-200">
            <CardHeader>
              <CardTitle className="font-display text-xl text-slate-900">Recent Applications</CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
                </div>
              ) : applications && applications.length > 0 ? (
                <div className="space-y-4">
                  {applications.slice(0, 5).map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded bg-white border border-slate-200 flex items-center justify-center text-slate-700 font-bold">
                          {app.internship.company[0]}
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900">{app.internship.title}</h4>
                          <p className="text-sm text-slate-500">{app.internship.company}</p>
                        </div>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                        ${app.status === 'applied' ? 'bg-blue-100 text-blue-700' : 
                          app.status === 'interviewing' ? 'bg-orange-100 text-orange-700' :
                          app.status === 'offer' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                        {app.status}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>You haven't applied to any internships yet.</p>
                  <Link href="/internships">
                    <Button variant="ghost" className="text-blue-600">Start browsing</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Tips or Recommended */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
            <CardHeader>
              <CardTitle className="font-display text-xl text-white">Career Tips</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <h4 className="font-bold text-blue-300">Resume Polish</h4>
                <p className="text-sm text-slate-300">Ensure your coursework highlights relevant software like AutoCAD, Revit, and Civil 3D.</p>
              </div>
              <div className="space-y-2">
                <h4 className="font-bold text-blue-300">Cover Letters</h4>
                <p className="text-sm text-slate-300">Tailor your letter to the specific discipline (structural vs water resources).</p>
              </div>
              <div className="pt-4">
                <Button variant="outline" className="w-full border-slate-600 text-slate-200 hover:bg-slate-700 hover:text-white">
                  Read Career Guide
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
