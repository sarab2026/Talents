"use client";

import { useState, useTransition } from "react";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  startOfWeek,
  endOfWeek,
  isToday,
} from "date-fns";
import { ChevronLeft, ChevronRight, Plus, X, Trash2 } from "lucide-react";
import type { Event } from "@/lib/types";
import { createEvent, deleteEvent } from "@/actions/events";

interface CalendarProps {
  events: Event[];
  departmentId: string;
  departmentColor: string;
  slug: string;
}

export default function Calendar({
  events,
  departmentId,
  departmentColor,
  slug,
}: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const eventsForDate = (date: Date) =>
    events.filter((e) => isSameDay(new Date(e.start_date), date));

  const selectedEvents = selectedDate ? eventsForDate(selectedDate) : [];

  function prevMonth() {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() - 1, 1));
  }

  function nextMonth() {
    setCurrentDate((d) => new Date(d.getFullYear(), d.getMonth() + 1, 1));
  }

  async function handleCreate(formData: FormData) {
    startTransition(async () => {
      await createEvent(formData);
      setShowForm(false);
    });
  }

  async function handleDelete(id: string) {
    startTransition(async () => {
      await deleteEvent(id, slug);
    });
  }

  return (
    <div className="space-y-4">
      {/* Month header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {format(currentDate, "MMMM yyyy")}
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            className="p-2 rounded-xl hover:bg-card-hover transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCurrentDate(new Date())}
            className="px-3 py-1.5 rounded-xl text-xs font-medium hover:bg-card-hover transition-colors"
          >
            Today
          </button>
          <button
            onClick={nextMonth}
            className="p-2 rounded-xl hover:bg-card-hover transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-px">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-center text-[11px] font-medium text-muted py-2">
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-px bg-border rounded-xl overflow-hidden">
        {days.map((day) => {
          const dayEvents = eventsForDate(day);
          const inMonth = isSameMonth(day, currentDate);
          const today = isToday(day);
          const selected = selectedDate && isSameDay(day, selectedDate);
          return (
            <button
              key={day.toISOString()}
              onClick={() => setSelectedDate(day)}
              className={`relative h-20 sm:h-24 p-1.5 text-left transition-colors
                ${inMonth ? "bg-card" : "bg-card/50"}
                ${selected ? "ring-2 ring-inset" : "hover:bg-card-hover"}
              `}
              style={selected ? { ["--tw-ring-color" as string]: departmentColor } : undefined}
            >
              <span
                className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium
                  ${today ? "text-white" : inMonth ? "text-foreground" : "text-muted"}
                `}
                style={today ? { backgroundColor: departmentColor } : undefined}
              >
                {format(day, "d")}
              </span>
              <div className="mt-0.5 space-y-0.5">
                {dayEvents.slice(0, 2).map((ev) => (
                  <div
                    key={ev.id}
                    className="text-[10px] font-medium truncate px-1 py-0.5 rounded"
                    style={{
                      backgroundColor: departmentColor + "20",
                      color: departmentColor,
                    }}
                  >
                    {ev.title}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <div className="text-[10px] text-muted px-1">
                    +{dayEvents.length - 2} more
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected date panel */}
      {selectedDate && (
        <div className="bg-card rounded-2xl border border-border p-4 animate-fade-in">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-semibold">
              {format(selectedDate, "EEEE, MMMM d")}
            </h4>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowForm(true)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium
                  text-white transition-all hover:opacity-90"
                style={{ backgroundColor: departmentColor }}
              >
                <Plus className="w-3 h-3" /> Add Event
              </button>
              <button
                onClick={() => setSelectedDate(null)}
                className="p-1.5 rounded-lg hover:bg-card-hover transition-colors"
              >
                <X className="w-3.5 h-3.5 text-muted" />
              </button>
            </div>
          </div>

          {showForm && (
            <form action={handleCreate} className="mb-4 p-3 bg-background rounded-xl space-y-3 animate-fade-in">
              <input type="hidden" name="department_id" value={departmentId} />
              <input type="hidden" name="slug" value={slug} />
              <input
                type="hidden"
                name="start_date"
                value={selectedDate.toISOString()}
              />
              <input
                name="title"
                placeholder="Event title"
                required
                className="w-full px-3 py-2 rounded-lg bg-card border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              />
              <textarea
                name="description"
                placeholder="Description (optional)"
                rows={2}
                className="w-full px-3 py-2 rounded-lg bg-card border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40 resize-none"
              />
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs text-muted">
                  <input type="checkbox" name="all_day" value="true" className="rounded" />
                  All day
                </label>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-white
                    transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: departmentColor }}
                >
                  {isPending ? "Saving..." : "Save Event"}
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

          {selectedEvents.length === 0 && !showForm && (
            <p className="text-xs text-muted py-2">No events on this day</p>
          )}
          {selectedEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex items-start gap-3 py-2 px-3 rounded-xl hover:bg-card-hover transition-colors group"
            >
              <div
                className="mt-1 w-2 h-2 rounded-full flex-shrink-0"
                style={{ backgroundColor: departmentColor }}
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium">{ev.title}</p>
                {ev.description && (
                  <p className="text-xs text-muted mt-0.5">{ev.description}</p>
                )}
                <p className="text-xs text-muted mt-0.5">
                  {ev.all_day
                    ? "All day"
                    : format(new Date(ev.start_date), "h:mm a")}
                </p>
              </div>
              <button
                onClick={() => handleDelete(ev.id)}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg
                  hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
