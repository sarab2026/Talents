"use server";

import { getSupabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";

export async function getCommunications(departmentId: string) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("communications")
    .select("*")
    .eq("department_id", departmentId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
}

export async function getPendingCommunications(limit = 10) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from("communications")
    .select("*, departments(name, slug, color)")
    .neq("status", "sent")
    .order("scheduled_for", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function createCommunication(formData: FormData) {
  const supabase = getSupabase();
  const departmentId = formData.get("department_id") as string;
  const slug = formData.get("slug") as string;

  const { error } = await supabase.from("communications").insert({
    title: formData.get("title") as string,
    message: formData.get("message") as string,
    recipient: (formData.get("recipient") as string) || null,
    channel: (formData.get("channel") as string) || "email",
    status: (formData.get("status") as string) || "draft",
    scheduled_for: (formData.get("scheduled_for") as string) || null,
    department_id: departmentId,
  });

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}

export async function updateCommunicationStatus(
  id: string,
  status: string,
  slug: string
) {
  const supabase = getSupabase();
  const { error } = await supabase
    .from("communications")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}

export async function deleteCommunication(id: string, slug: string) {
  const supabase = getSupabase();
  const { error } = await supabase.from("communications").delete().eq("id", id);

  if (error) throw error;
  revalidatePath(`/${slug}`);
  revalidatePath("/");
}
