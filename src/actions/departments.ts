"use server";

import { getSupabase } from "@/lib/supabase";

export async function getDepartments() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("departments")
    .select("*")
    .order("name");

  if (error) throw error;
  return data;
}

export async function getDepartmentBySlug(slug: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("departments")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) throw error;
  return data;
}

export async function getDepartmentStats(departmentId: string) {
  const supabase = getSupabase();
  const [todosResult, eventsResult, commsResult] = await Promise.all([
    supabase
      .from("todos")
      .select("id, completed")
      .eq("department_id", departmentId),
    supabase
      .from("events")
      .select("id, start_date")
      .eq("department_id", departmentId)
      .gte("start_date", new Date().toISOString())
      .order("start_date", { ascending: true })
      .limit(1),
    supabase
      .from("communications")
      .select("id, status")
      .eq("department_id", departmentId)
      .neq("status", "sent"),
  ]);

  const todos = todosResult.data ?? [];
  const pendingTodos = todos.filter((t) => !t.completed).length;
  const nextEvent = eventsResult.data?.[0] ?? null;
  const pendingComms = commsResult.data?.length ?? 0;

  return { pendingTodos, totalTodos: todos.length, nextEvent, pendingComms };
}

export async function getDepartmentDetails(departmentId: string) {
  const supabase = getSupabase();
  const [todosResult, eventsResult, commsResult] = await Promise.all([
    supabase
      .from("todos")
      .select("id, title, priority, due_date, completed")
      .eq("department_id", departmentId)
      .eq("completed", false)
      .order("due_date", { ascending: true, nullsFirst: false })
      .limit(4),
    supabase
      .from("events")
      .select("id, title, start_date, all_day")
      .eq("department_id", departmentId)
      .gte("start_date", new Date().toISOString())
      .order("start_date", { ascending: true })
      .limit(4),
    supabase
      .from("communications")
      .select("id, title, channel, status, scheduled_for")
      .eq("department_id", departmentId)
      .neq("status", "sent")
      .order("created_at", { ascending: false })
      .limit(4),
  ]);

  return {
    todos: todosResult.data ?? [],
    events: eventsResult.data ?? [],
    communications: commsResult.data ?? [],
  };
}
