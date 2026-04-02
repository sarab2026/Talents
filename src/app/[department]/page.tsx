export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { getDepartmentBySlug } from "@/actions/departments";
import { getTodos } from "@/actions/todos";
import { getEvents } from "@/actions/events";
import { getCommunications } from "@/actions/communications";
import DepartmentTabs from "@/components/DepartmentTabs";
import {
  DollarSign,
  Heart,
  Monitor,
  Code,
  Megaphone,
} from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  finances: DollarSign,
  "youth-ministry": Heart,
  "it-team": Monitor,
  "software-systems": Code,
  announcements: Megaphone,
};

interface PageProps {
  params: Promise<{ department: string }>;
}

export default async function DepartmentPage({ params }: PageProps) {
  const { department: slug } = await params;
  const dept = await getDepartmentBySlug(slug);

  if (!dept) notFound();

  const [todos, events, communications] = await Promise.all([
    getTodos(dept.id),
    getEvents(dept.id),
    getCommunications(dept.id),
  ]);

  const Icon = iconMap[dept.slug] ?? Code;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Department header */}
      <div className="flex items-center gap-4">
        <div
          className="flex items-center justify-center w-12 h-12 rounded-2xl"
          style={{ backgroundColor: dept.color + "18" }}
        >
          <Icon className="w-6 h-6" style={{ color: dept.color }} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {dept.name}
          </h1>
          <p className="text-sm text-muted">
            {todos.filter((t: { completed: boolean }) => !t.completed).length} tasks &middot;{" "}
            {events.length} events &middot;{" "}
            {communications.filter((c: { status: string }) => c.status !== "sent").length} pending
            messages
          </p>
        </div>
      </div>

      <DepartmentTabs
        departmentId={dept.id}
        departmentColor={dept.color}
        slug={dept.slug}
        todos={todos}
        events={events}
        communications={communications}
      />
    </div>
  );
}
