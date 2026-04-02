"use server";

import { getSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function getTodos(departmentId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("todos")
    .select("*")
    .eq("department_id", departmentId)
    .order("completed", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getAllTodos() {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("todos")
    .select("*, departments(name, slug, color)")
    .eq("completed", false)
    .order("due_date", { ascending: true, nullsFirst: false })
    .limit(20);

  if (error) throw error;
  return data;
}

export async function createTodo(formData: FormData) {
  const supabase = getSupabase();
  const departmentId = formData.get("department_id") as string;
  const slug = formData.get("slug") as string;

  const { error } = await supabase.from("todos").insert({
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || null,
    priority: (formData.get("priority") as string) || "medium",
    due_date: (formData.get("due_date") as string) || null,
    department_id: departmentId,
  });

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}

export async function toggleTodo(id: string, completed: boolean, slug: string) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from("todos")
    .update({ completed, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}

export async function deleteTodo(id: string, slug: string) {
  const supabase = getSupabase();
  const { error } = await supabase.from("todos").delete().eq("id", id);

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}
