import { useAuth } from "@/hooks/use-auth";
import { useTimeEntries } from "@/hooks/use-time-entries";
import { useTodos } from "@/hooks/use-todos";
import { useDailyLogs } from "@/hooks/use-daily-logs";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, ListTodo, BookOpen, CheckCircle, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { format, startOfWeek, endOfWeek, isWithinInterval } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: timeEntries, isLoading: timeLoading } = useTimeEntries();
  const { data: todos, isLoading: todosLoading } = useTodos();
  const { data: dailyLogs, isLoading: logsLoading } = useDailyLogs();

  const isLoading = timeLoading || todosLoading || logsLoading;

  // Calculate this week's hours
  const now = new Date();
  const weekStart = startOfWeek(now, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 });
  
  const weeklyEntries = timeEntries?.filter(entry => {
    const entryDate = new Date(entry.date);
    return isWithinInterval(entryDate, { start: weekStart, end: weekEnd });
  }) || [];

  const weeklyHours = weeklyEntries.reduce((sum, entry) => {
    const start = new Date(`2000-01-01T${entry.startTime}`);
    const end = new Date(`2000-01-01T${entry.endTime}`);
    const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    const netHours = diff - (entry.breakMinutes || 0) / 60;
    return sum + netHours;
  }, 0);

  const weeklyOvertime = Math.max(0, weeklyHours - 40);

  // Active todos count
  const activeTodos = todos?.filter(t => !t.completed) || [];
  const completedTodosToday = todos?.filter(t => {
    if (!t.completed) return false;
    const today = format(new Date(), 'yyyy-MM-dd');
    return t.updatedAt && format(new Date(t.updatedAt), 'yyyy-MM-dd') === today;
  }) || [];

  // Recent log entries
  const recentLogs = dailyLogs?.slice(0, 3) || [];

  const stats = [
    {
      title: "This Week",
      value: `${weeklyHours.toFixed(1)}h`,
      subtitle: weeklyOvertime > 0 ? `+${weeklyOvertime.toFixed(1)}h overtime` : "of 40h target",
      icon: Clock,
      color: "text-blue-600",
      bg: "bg-blue-100",
      href: "/time-tracking"
    },
    {
      title: "Active Tasks",
      value: activeTodos.length,
      subtitle: `${completedTodosToday.length} completed today`,
      icon: ListTodo,
      color: "text-orange-600",
      bg: "bg-orange-100",
      href: "/todos"
    },
    {
      title: "Log Entries",
      value: dailyLogs?.length || 0,
      subtitle: "Total documented days",
      icon: BookOpen,
      color: "text-green-600",
      bg: "bg-green-100",
      href: "/daily-log"
    },
    {
      title: "Time Entries",
      value: timeEntries?.length || 0,
      subtitle: "Days tracked",
      icon: CheckCircle,
      color: "text-purple-600",
      bg: "bg-purple-100",
      href: "/time-tracking"
    }
  ];

  if (!user) return null;

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-slate-900" data-testid="text-welcome">
              Welcome back, {user.firstName}
            </h1>
            <p className="text-slate-500 mt-1">Track your internship progress and document your learning.</p>
          </div>
          <Link href="/daily-log">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-600/20" data-testid="button-add-log-entry">
              Add Log Entry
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
              <Link href={stat.href}>
                <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer" data-testid={`card-stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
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
                    <p className="text-xs text-slate-400 mt-1">{stat.subtitle}</p>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Active Todos */}
          <Card className="col-span-1 lg:col-span-2 border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="font-display text-xl text-slate-900">Active Tasks</CardTitle>
              <Link href="/todos">
                <Button variant="ghost" size="sm" className="text-blue-600" data-testid="link-view-all-todos">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {todosLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : activeTodos.length > 0 ? (
                <div className="space-y-3">
                  {activeTodos.slice(0, 5).map((todo) => (
                    <div key={todo.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100" data-testid={`dashboard-todo-${todo.id}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${
                          todo.priority === 'high' ? 'bg-red-500' :
                          todo.priority === 'medium' ? 'bg-orange-500' : 'bg-green-500'
                        }`} />
                        <span className="font-medium text-slate-900">{todo.title}</span>
                      </div>
                      {todo.dueDate && (
                        <span className="text-xs text-slate-500">
                          Due {format(new Date(todo.dueDate), 'MMM d')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-500">
                  <ListTodo className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No active tasks. Great job!</p>
                  <Link href="/todos">
                    <Button variant="ghost" className="text-blue-600 mt-2" data-testid="button-add-first-todo">Add a task</Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Log Entries */}
          <Card className="bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardTitle className="font-display text-xl text-white">Recent Logs</CardTitle>
              <Link href="/daily-log">
                <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white" data-testid="link-view-all-logs">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="space-y-4">
              {logsLoading ? (
                <div className="space-y-4">
                  {[1, 2].map(i => <Skeleton key={i} className="h-16 w-full bg-slate-700" />)}
                </div>
              ) : recentLogs.length > 0 ? (
                recentLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700" data-testid={`dashboard-log-${log.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-slate-400">
                        {format(new Date(log.date), 'MMM d, yyyy')}
                      </span>
                    </div>
                    <p className="text-sm text-slate-300 line-clamp-2">
                      {log.learned || log.challenges || "No notes"}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-slate-400">
                  <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">Start documenting your learning</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
