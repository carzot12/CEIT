import { useState } from "react";
import { Layout } from "@/components/layout";
import { useTodos, useCreateTodo, useUpdateTodo, useDeleteTodo } from "@/hooks/use-todos";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, CheckCircle2, Circle, Calendar } from "lucide-react";
import { format } from "date-fns";
import type { Todo } from "@shared/schema";

const priorityColors: Record<string, string> = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
};

export default function TodosPage() {
  const { data: todos, isLoading } = useTodos();
  const createTodo = useCreateTodo();
  const updateTodo = useUpdateTodo();
  const deleteTodo = useDeleteTodo();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [dueDate, setDueDate] = useState("");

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
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-slate-900" data-testid="text-page-title">
            Todo List
          </h1>
          <p className="text-slate-500 mt-1">Manage your tasks and stay organized</p>
        </div>

        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="font-display text-xl text-slate-900">Add New Todo</CardTitle>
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
                className="bg-blue-600 hover:bg-blue-700 text-white"
                data-testid="button-add-todo"
              >
                <Plus className="mr-2 w-4 h-4" />
                {createTodo.isPending ? "Adding..." : "Add"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center gap-2">
              <Circle className="w-5 h-5 text-blue-600" />
              <CardTitle className="font-display text-xl text-slate-900">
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

          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <CardTitle className="font-display text-xl text-slate-900">
                Completed ({completedTodos.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : completedTodos.length > 0 ? (
                <div className="space-y-3" data-testid="list-completed-todos">
                  {completedTodos.map((todo) => (
                    <TodoItem key={todo.id} todo={todo} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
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
