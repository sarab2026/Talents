export const dynamic = "force-dynamic";

import { getDepartments, getDepartmentDetails } from "@/actions/departments";
import Link from "next/link";
import {
  DollarSign,
  Heart,
  Monitor,
  Code,
  Megaphone,
  CheckCircle2,
  Calendar,
  MessageSquare,
  ArrowRight,
  Clock,
  Circle,
} from "lucide-react";
import { format, isToday, isTomorrow, formatDistanceToNow } from "date-fns";

const iconMap: Record<string, React.ElementType> = {
  finances: DollarSign,
  "youth-ministry": Heart,
  "it-team": Monitor,
  "software-systems": Code,
  announcements: Megaphone,
};

export default async function DashboardHome() {
  const departments = await getDepartments();
  const details = await Promise.all(
    departments.map((d) => getDepartmentDetails(d.id))
  );

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted mt-1">
          {format(new Date(), "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      {/* Department cards with embedded details */}
      <div className="space-y-6">
        {departments.map((dept, i) => {
          const Icon = iconMap[dept.slug] ?? Code;
          const d = details[i];
          return (
            <div
              key={dept.id}
              className="bg-card rounded-2xl border border-border overflow-hidden
                hover:shadow-lg hover:shadow-purple/5 transition-all duration-200"
            >
              {/* Department header */}
              <Link
                href={`/${dept.slug}`}
                className="group flex items-center justify-between p-5 pb-4
                  hover:bg-card-hover transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center justify-center w-10 h-10 rounded-xl"
                    style={{ backgroundColor: dept.color + "18" }}
                  >
                    <Icon className="w-5 h-5" style={{ color: dept.color }} />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold">{dept.name}</h2>
                    <p className="text-xs text-muted mt-0.5">
                      {d.todos.length} tasks &middot; {d.events.length} events &middot;{" "}
                      {d.communications.length} messages
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-muted opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>

              {/* Three-column content */}
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
                {/* Tasks */}
                <div className="p-4 pt-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5 mb-3">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Upcoming Tasks
                  </h3>
                  <div className="space-y-1.5">
                    {d.todos.length === 0 && (
                      <p className="text-xs text-muted py-3 text-center">
                        All caught up
                      </p>
                    )}
                    {d.todos.map((todo) => (
                      <div
                        key={todo.id}
                        className="flex items-start gap-2.5 py-1.5 px-2 rounded-lg hover:bg-card-hover transition-colors"
                      >
                        <Circle className="w-3.5 h-3.5 mt-0.5 text-border flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate leading-tight">
                            {todo.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <PriorityBadge priority={todo.priority} />
                            {todo.due_date && (
                              <span className="text-[10px] text-muted">
                                {formatDateShort(todo.due_date)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Events */}
                <div className="p-4 pt-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5 mb-3">
                    <Calendar className="w-3.5 h-3.5" />
                    Upcoming Events
                  </h3>
                  <div className="space-y-1.5">
                    {d.events.length === 0 && (
                      <p className="text-xs text-muted py-3 text-center">
                        No upcoming events
                      </p>
                    )}
                    {d.events.map((event) => (
                      <div
                        key={event.id}
                        className="flex items-start gap-2.5 py-1.5 px-2 rounded-lg hover:bg-card-hover transition-colors"
                      >
                        <div
                          className="mt-0.5 w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0"
                          style={{ backgroundColor: dept.color }}
                        >
                          {format(new Date(event.start_date), "d")}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate leading-tight">
                            {event.title}
                          </p>
                          <p className="text-[10px] text-muted mt-0.5">
                            {formatDateShort(event.start_date)}
                            {!event.all_day &&
                              ` at ${format(new Date(event.start_date), "h:mm a")}`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Communications */}
                <div className="p-4 pt-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5 mb-3">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Communications
                  </h3>
                  <div className="space-y-1.5">
                    {d.communications.length === 0 && (
                      <p className="text-xs text-muted py-3 text-center">
                        No pending messages
                      </p>
                    )}
                    {d.communications.map((comm) => (
                      <div
                        key={comm.id}
                        className="flex items-start gap-2.5 py-1.5 px-2 rounded-lg hover:bg-card-hover transition-colors"
                      >
                        <Clock className="w-3.5 h-3.5 mt-0.5 text-muted flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate leading-tight">
                            {comm.title}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <StatusBadge status={comm.status} />
                            <span className="text-[10px] text-muted capitalize">
                              {comm.channel}
                            </span>
                            {comm.scheduled_for && (
                              <span className="text-[10px] text-muted">
                                &middot; {formatDateShort(comm.scheduled_for)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function formatDateShort(dateStr: string) {
  const d = new Date(dateStr);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  return formatDistanceToNow(d, { addSuffix: true });
}

function PriorityBadge({ priority }: { priority: string }) {
  const styles: Record<string, string> = {
    urgent: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
    high: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
    medium: "bg-purple-light text-purple dark:bg-purple-light dark:text-purple",
    low: "bg-teal-light text-teal-dark dark:bg-teal-light dark:text-teal",
  };
  return (
    <span
      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${styles[priority] ?? styles.medium}`}
    >
      {priority}
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    draft: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
    scheduled: "bg-purple-light text-purple dark:bg-purple-light dark:text-purple",
    sent: "bg-green-light text-green-dark dark:bg-green-light dark:text-green",
  };
  return (
    <span
      className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${styles[status] ?? styles.draft}`}
    >
      {status}
    </span>
  );
}
