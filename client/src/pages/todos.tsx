import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/layout";
import { useTodos, useCreateTodo, useUpdateTodo, useDeleteTodo } from "@/hooks/use-todos";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, CheckCircle2, Circle, Calendar, Download, Printer, AlertTriangle } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import type { Todo, UserProject } from "@shared/schema";

const priorityColors: Record<string, string> = {
  low: "bg-gradient-to-br from-emerald-500 to-green-500 text-white",
  medium: "bg-gradient-to-br from-orange-500 to-amber-500 text-white",
  high: "bg-gradient-to-br from-red-500 to-pink-500 text-white",
};

export default function TodosPage() {
  const { data: todos, isLoading } = useTodos();
  const { data: activeProject } = useQuery<UserProject | null>({
    queryKey: ["/api/projects/active"],
  });
  const createTodo = useCreateTodo();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState("");
  
  const hasActiveProject = !!activeProject;

  const activeTodos = todos?.filter((t) => !t.completed) || [];
  const completedTodos = todos?.filter((t) => t.completed) || [];

  const handleAddTodo = async () => {
    if (!title.trim()) {
      toast({ title: "Please enter a title", variant: "destructive" });
      return;
    }
    try {
      await createTodo.mutateAsync({
        title: title.trim(),
        priority,
        dueDate: dueDate || undefined,
      });
      setTitle("");
      setDueDate("");
      setPriority("medium");
      toast({ title: "Todo added successfully" });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add todo",
        variant: "destructive",
      });
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    try {
      await updateTodo.mutateAsync({
        id: todo.id,
        completed: !todo.completed,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update todo",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteTodo.mutateAsync(id);
      toast({ title: "Todo deleted" });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete todo",
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    if (!todos || todos.length === 0) {
      toast({ title: "No todos to export", variant: "destructive" });
      return;
    }

    const csv = [
      ["Title", "Priority", "Due Date", "Status"].join(";"),
      ...todos.map((todo) => [
        todo.title,
        todo.priority || "medium",
        todo.dueDate ? format(new Date(todo.dueDate), "yyyy-MM-dd") : "",
        todo.completed ? "Completed" : "Active",
      ].join(";")),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "todos.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: "Export successful" });
  };

  const handlePrint = () => {
    if (!todos || todos.length === 0) {
      toast({ title: "No todos to print", variant: "destructive" });
      return;
    }

    const printContent = `
      <html>
        <head>
          <title>Todo List</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; margin-bottom: 10px; }
            h2 { color: #666; margin-top: 20px; margin-bottom: 10px; }
            .summary { margin-bottom: 20px; padding: 10px; background: #f5f5f5; border-radius: 4px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background-color: #f5f5f5; font-weight: bold; }
            tr:nth-child(even) { background-color: #fafafa; }
            .completed { text-decoration: line-through; color: #999; }
            .priority-high { color: #dc2626; font-weight: bold; }
            .priority-medium { color: #f59e0b; }
            .priority-low { color: #10b981; }
          </style>
        </head>
        <body>
          <h1>Todo List</h1>
          <div class="summary">
            <strong>Active:</strong> ${activeTodos.length} | 
            <strong>Completed:</strong> ${completedTodos.length}
          </div>
          
          <h2>Active Tasks</h2>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              ${activeTodos.length > 0 ? activeTodos.map((todo) => `
                <tr>
                  <td>${todo.title}</td>
                  <td class="priority-${todo.priority || 'medium'}">${todo.priority || "medium"}</td>
                  <td>${todo.dueDate ? format(new Date(todo.dueDate), "MMM dd, yyyy") : "-"}</td>
                </tr>
              `).join("") : '<tr><td colspan="3">No active tasks</td></tr>'}
            </tbody>
          </table>

          <h2>Completed Tasks</h2>
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Priority</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              ${completedTodos.length > 0 ? completedTodos.map((todo) => `
                <tr>
                  <td class="completed">${todo.title}</td>
                  <td>${todo.priority || "medium"}</td>
                  <td>${todo.dueDate ? format(new Date(todo.dueDate), "MMM dd, yyyy") : "-"}</td>
                </tr>
              `).join("") : '<tr><td colspan="3">No completed tasks</td></tr>'}
            </tbody>
          </table>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
    }
  };

  const TodoItem = ({ todo }: { todo: Todo }) => (
    <div
      className="flex items-center gap-3 p-4 border rounded-lg bg-white hover-elevate"
      data-testid={`todo-item-${todo.id}`}
    >
      <Checkbox
        checked={todo.completed ?? false}
        onCheckedChange={() => handleToggleComplete(todo)}
        data-testid={`checkbox-todo-${todo.id}`}
      />
      <div className="flex-1 min-w-0">
        <p
          className={`font-medium ${todo.completed ? "line-through text-slate-400" : "text-slate-900"}`}
          data-testid={`text-todo-title-${todo.id}`}
        >
          {todo.title}
        </p>
        {todo.dueDate && (
          <div className="flex items-center gap-1 mt-1 text-sm text-slate-500">
            <Calendar className="w-3 h-3" />
            <span data-testid={`text-todo-due-${todo.id}`}>
              {format(new Date(todo.dueDate), "MMM dd, yyyy")}
            </span>
          </div>
        )}
      </div>
      <Badge
        className={priorityColors[todo.priority || "medium"]}
        data-testid={`badge-priority-${todo.id}`}
      >
        {todo.priority || "medium"}
      </Badge>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleDelete(todo.id)}
        className="text-red-600 hover:text-red-700 hover:bg-red-50"
        data-testid={`button-delete-todo-${todo.id}`}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div>
  );

  return (
    <Layout>
      <div className="space-y-8 max-w-4xl mx-auto">
        {!hasActiveProject && (
          <Alert variant="destructive" data-testid="alert-no-project">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No Active Internship</AlertTitle>
            <AlertDescription>
              You need an active internship project to add and view todos.{" "}
              <Link href="/projects" className="underline font-medium">
                Go to Projects
              </Link>{" "}
              to create or activate one.
            </AlertDescription>
          </Alert>
        )}
        
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-extrabold" data-testid="text-page-title">
              Todo <span className="text-gradient">List</span>
            </h1>
            <p className="text-muted-foreground mt-1">Manage your tasks and stay organized</p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={!todos?.length}
              data-testid="button-export"
            >
              <Download className="mr-2 w-4 h-4" />
              Export
            </Button>
            <Button
              variant="outline"
              onClick={handlePrint}
              disabled={!todos?.length}
              data-testid="button-print"
            >
              <Printer className="mr-2 w-4 h-4" />
              Print
            </Button>
          </div>
        </div>

        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-xl font-bold">Add New Todo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <Input
                placeholder="What needs to be done?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddTodo()}
                className="flex-1"
                data-testid="input-todo-title"
              />
              <Select value={priority} onValueChange={(v) => setPriority(v as "low" | "medium" | "high")}>
                <SelectTrigger className="w-full md:w-40" data-testid="select-priority">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low" data-testid="select-priority-low">Low</SelectItem>
                  <SelectItem value="medium" data-testid="select-priority-medium">Medium</SelectItem>
                  <SelectItem value="high" data-testid="select-priority-high">High</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full md:w-44"
                data-testid="input-due-date"
              />
              <Button
                onClick={handleAddTodo}
                disabled={createTodo.isPending}
                className="gradient-primary border-0"
                data-testid="button-add-todo"
              >
                <Plus className="mr-2 w-4 h-4" />
                {createTodo.isPending ? "Adding..." : "Add"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center">
                <Circle className="w-3 h-3 text-white" />
              </div>
              <CardTitle className="text-xl font-bold">
                Active ({activeTodos.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : activeTodos.length > 0 ? (
                <div className="space-y-3" data-testid="list-active-todos">
                  {activeTodos.map((todo) => (
                    <TodoItem key={todo.id} todo={todo} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Circle className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No active todos. Add one above!</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50">
            <CardHeader className="flex flex-row items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
                <CheckCircle2 className="w-3 h-3 text-white" />
              </div>
              <CardTitle className="text-xl font-bold">
                Completed ({completedTodos.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-xl" />
                  ))}
                </div>
              ) : completedTodos.length > 0 ? (
                <div className="space-y-3" data-testid="list-completed-todos">
                  {completedTodos.map((todo) => (
                    <TodoItem key={todo.id} todo={todo} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p>No completed todos yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
