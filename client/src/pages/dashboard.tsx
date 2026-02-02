import { useAuth } from "@/hooks/use-auth";
import { useTimeEntries } from "@/hooks/use-time-entries";
import { useTodos } from "@/hooks/use-todos";
import { useDailyLogs } from "@/hooks/use-daily-logs";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock, ListTodo, BookOpen, CheckCircle, ArrowRight, Plus, Building2 } from "lucide-react";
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
  const activeTodos = todos?.filter(t => !t.completed) || [];
  const recentLogs = dailyLogs?.slice(0, 3) || [];

  const stats = [
    {
      title: "This Week",
      value: `${weeklyHours.toFixed(1)}h`,
      subtitle: weeklyOvertime > 0 ? `+${weeklyOvertime.toFixed(1)}h overtime` : "of 40h target",
      icon: Clock,
      color: "bg-primary",
      href: "/time-tracking"
    },
    {
      title: "Active Tasks",
      value: activeTodos.length,
      subtitle: "pending completion",
      icon: ListTodo,
      color: "bg-secondary",
      href: "/todos"
    },
    {
      title: "Log Entries",
      value: dailyLogs?.length || 0,
      subtitle: "total documented",
      icon: BookOpen,
      color: "bg-primary",
      href: "/daily-log"
    },
    {
      title: "Days Tracked",
      value: timeEntries?.length || 0,
      subtitle: "time entries",
      icon: CheckCircle,
      color: "bg-secondary",
      href: "/time-tracking"
    }
  ];

  if (!user) return null;

  return (
    <Layout>
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold" data-testid="text-welcome">
                Welcome, {user.firstName}
              </h1>
              <p className="text-muted-foreground">Your internship progress overview</p>
            </div>
          </div>
          <Link href="/daily-log">
            <Button className="bg-secondary text-secondary-foreground hover:bg-secondary/90" data-testid="button-add-log-entry">
              <Plus className="w-4 h-4 mr-2" />
              Add Log Entry
            </Button>
          </Link>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-border">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.title}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.1 }}
            >
              <Link href={stat.href}>
                <div className="bg-card p-6 hover:bg-muted transition-colors cursor-pointer h-full" data-testid={`card-stat-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
                  <div className={`w-10 h-10 ${stat.color} flex items-center justify-center mb-4`}>
                    <stat.icon className={`w-5 h-5 ${stat.color === 'bg-primary' ? 'text-primary-foreground' : 'text-secondary-foreground'}`} />
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-16 mb-1" />
                  ) : (
                    <div className="text-3xl font-display font-bold">{stat.value}</div>
                  )}
                  <p className="text-xs text-muted-foreground uppercase tracking-wide mt-2">{stat.title}</p>
                  <p className="text-xs text-muted-foreground/70 mt-1">{stat.subtitle}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Active Todos */}
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border">
              <CardTitle className="font-display flex items-center gap-3">
                <div className="w-8 h-8 bg-secondary flex items-center justify-center">
                  <ListTodo className="w-4 h-4 text-secondary-foreground" />
                </div>
                Active Tasks
              </CardTitle>
              <Link href="/todos">
                <Button variant="ghost" size="sm" data-testid="link-view-all-todos">
                  View All
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {todosLoading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map(i => <Skeleton key={i} className="h-14 w-full" />)}
                </div>
              ) : activeTodos.length > 0 ? (
                <div className="divide-y divide-border">
                  {activeTodos.slice(0, 5).map((todo) => (
                    <div key={todo.id} className="flex items-center justify-between p-4 hover:bg-muted transition-colors" data-testid={`dashboard-todo-${todo.id}`}>
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 ${
                          todo.priority === 'high' ? 'bg-destructive' :
                          todo.priority === 'medium' ? 'bg-primary' : 
                          'bg-muted-foreground'
                        }`} />
                        <span className="font-medium">{todo.title}</span>
                      </div>
                      {todo.dueDate && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1">
                          {format(new Date(todo.dueDate), 'MMM d')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-muted flex items-center justify-center mx-auto mb-4">
                    <ListTodo className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <p className="text-muted-foreground mb-4">No active tasks</p>
                  <Link href="/todos">
                    <Button variant="outline" size="sm" data-testid="button-add-first-todo">
                      <Plus className="w-4 h-4 mr-2" />
                      Add a task
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Logs */}
          <Card className="border-border bg-secondary text-secondary-foreground overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-secondary-foreground/10">
              <CardTitle className="font-display flex items-center gap-3 text-secondary-foreground">
                <div className="w-8 h-8 bg-secondary-foreground/10 flex items-center justify-center">
                  <BookOpen className="w-4 h-4 text-secondary-foreground" />
                </div>
                Recent Logs
              </CardTitle>
              <Link href="/daily-log">
                <Button variant="ghost" size="sm" className="text-secondary-foreground/80 hover:text-secondary-foreground hover:bg-secondary-foreground/10" data-testid="link-view-all-logs">
                  View All
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="p-0">
              {logsLoading ? (
                <div className="p-4 space-y-3">
                  {[1, 2].map(i => <Skeleton key={i} className="h-16 w-full bg-secondary-foreground/10" />)}
                </div>
              ) : recentLogs.length > 0 ? (
                <div className="divide-y divide-secondary-foreground/10">
                  {recentLogs.map((log) => (
                    <div key={log.id} className="p-4 hover:bg-secondary-foreground/5 transition-colors" data-testid={`dashboard-log-${log.id}`}>
                      <div className="text-xs text-secondary-foreground/60 mb-2">
                        {format(new Date(log.date), 'EEEE, MMM d')}
                      </div>
                      <p className="text-sm text-secondary-foreground/90 line-clamp-2">
                        {log.learned || log.challenges || "No notes"}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <BookOpen className="w-10 h-10 mx-auto mb-3 text-secondary-foreground/30" />
                  <p className="text-sm text-secondary-foreground/60">Start documenting</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
