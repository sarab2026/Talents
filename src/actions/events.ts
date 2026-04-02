"use server";

import { getSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function getEvents(departmentId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("department_id", departmentId)
    .order("start_date", { ascending: true });

  if (error) throw error;
  return data;
}

export async function getUpcomingEvents(limit = 10) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("events")
    .select("*, departments(name, slug, color)")
    .gte("start_date", new Date().toISOString())
    .order("start_date", { ascending: true })
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function getEventsForMonth(departmentId: string, year: number, month: number) {
  const supabase = getSupabase();
  const start = new Date(year, month, 1).toISOString();
  const end = new Date(year, month + 1, 0, 23, 59, 59).toISOString();

  const { data, error } = await supabase
    .from("events")
    .select("*")
    .eq("department_id", departmentId)
    .gte("start_date", start)
    .lte("start_date", end)
    .order("start_date", { ascending: true });

  if (error) throw error;
  return data;
}

export async function createEvent(formData: FormData) {
  const supabase = getSupabase();
  const departmentId = formData.get("department_id") as string;
  const slug = formData.get("slug") as string;

  const { error } = await supabase.from("events").insert({
    title: formData.get("title") as string,
    description: (formData.get("description") as string) || null,
    start_date: formData.get("start_date") as string,
    end_date: (formData.get("end_date") as string) || null,
    all_day: formData.get("all_day") === "true",
    department_id: departmentId,
  });

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}

export async function deleteEvent(id: string, slug: string) {
  const supabase = getSupabase();
  const { error } = await supabase.from("events").delete().eq("id", id);

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}
