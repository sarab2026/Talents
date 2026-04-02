"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Circle, CheckCircle2, X } from "lucide-react";
import type { Todo } from "@/lib/types";
import { createTodo, toggleTodo, deleteTodo } from "@/actions/todos";
import { format } from "date-fns";

interface TodoListProps {
  todos: Todo[];
  departmentId: string;
  departmentColor: string;
  slug: string;
}

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };
const PRIORITY_STYLES: Record<string, string> = {
  urgent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  medium: "bg-purple-light text-purple dark:bg-purple-light dark:text-purple",
  low: "bg-teal-light text-teal-dark dark:bg-teal-light dark:text-teal",
};

export default function TodoList({
  todos,
  departmentId,
  departmentColor,
  slug,
}: TodoListProps) {
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [isPending, startTransition] = useTransition();

  const filtered = todos
    .filter((t) => {
      if (filter === "active") return !t.completed;
      if (filter === "completed") return t.completed;
      return true;
    })
    .sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (
        PRIORITY_ORDER[a.priority as keyof typeof PRIORITY_ORDER] -
        PRIORITY_ORDER[b.priority as keyof typeof PRIORITY_ORDER]
      );
    });

  const activeCount = todos.filter((t) => !t.completed).length;

  async function handleCreate(formData: FormData) {
    startTransition(async () => {
      await createTodo(formData);
      setShowForm(false);
    });
  }

  async function handleToggle(id: string, completed: boolean) {
    startTransition(async () => {
      await toggleTodo(id, !completed, slug);
    });
  }

  async function handleDelete(id: string) {
    startTransition(async () => {
      await deleteTodo(id, slug);
    });
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-lg font-semibold">Tasks</h3>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-card border border-border text-muted">
            {activeCount} active
          </span>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium
            text-white transition-all hover:opacity-90"
          style={{ backgroundColor: departmentColor }}
        >
          <Plus className="w-3.5 h-3.5" /> New Task
        </button>
      </div>

      {/* Segmented filter */}
      <div className="inline-flex bg-card rounded-xl border border-border p-0.5">
        {(["all", "active", "completed"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all capitalize
              ${
                filter === f
                  ? "bg-purple text-white shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* New task form */}
      {showForm && (
        <form
          action={handleCreate}
          className="bg-card rounded-2xl border border-border p-4 space-y-3 animate-fade-in"
        >
          <input type="hidden" name="department_id" value={departmentId} />
          <input type="hidden" name="slug" value={slug} />
          <input
            name="title"
            placeholder="Task title"
            required
            autoFocus
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
              focus:outline-none focus:ring-2 focus:ring-purple/40"
          />
          <textarea
            name="description"
            placeholder="Description (optional)"
            rows={2}
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
              focus:outline-none focus:ring-2 focus:ring-purple/40 resize-none"
          />
          <div className="flex flex-wrap gap-3">
            <div className="flex-1 min-w-[140px]">
              <label className="text-[11px] font-medium text-muted block mb-1">
                Priority
              </label>
              <select
                name="priority"
                defaultValue="medium"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
            <div className="flex-1 min-w-[140px]">
              <label className="text-[11px] font-medium text-muted block mb-1">
                Due Date
              </label>
              <input
                type="date"
                name="due_date"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-xs font-medium text-white
                transition-all hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: departmentColor }}
            >
              {isPending ? "Saving..." : "Add Task"}
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-xl text-xs font-medium bg-card-hover transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Task list */}
      <div className="space-y-1.5">
        {filtered.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted">No tasks found</p>
          </div>
        )}
        {filtered.map((todo) => (
          <div
            key={todo.id}
            className={`group flex items-start gap-3 p-3 rounded-xl border transition-all
              ${
                todo.completed
                  ? "bg-card/50 border-transparent opacity-60"
                  : "bg-card border-border hover:shadow-sm"
              }`}
          >
            <button
              onClick={() => handleToggle(todo.id, todo.completed)}
              className="mt-0.5 flex-shrink-0 transition-transform hover:scale-110"
            >
              {todo.completed ? (
                <CheckCircle2
                  className="w-5 h-5"
                  style={{ color: departmentColor }}
                />
              ) : (
                <Circle className="w-5 h-5 text-border hover:text-muted" />
              )}
            </button>
            <div className="flex-1 min-w-0">
              <p
                className={`text-sm font-medium ${
                  todo.completed ? "line-through text-muted" : ""
                }`}
              >
                {todo.title}
              </p>
              {todo.description && (
                <p className="text-xs text-muted mt-0.5 line-clamp-2">
                  {todo.description}
                </p>
              )}
              <div className="flex items-center gap-2 mt-1.5">
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                    PRIORITY_STYLES[todo.priority] ?? PRIORITY_STYLES.medium
                  }`}
                >
                  {todo.priority}
                </span>
                {todo.due_date && (
                  <span className="text-[11px] text-muted">
                    Due {format(new Date(todo.due_date), "MMM d")}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => handleDelete(todo.id)}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg
                hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
