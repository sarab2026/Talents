"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, CalendarDays, Clock } from "lucide-react";
import type { Event } from "@/lib/types";
import { createEvent, deleteEvent } from "@/actions/events";
import { format, isToday, isTomorrow, isPast } from "date-fns";

interface EventListProps {
  events: Event[];
  departmentId: string;
  departmentColor: string;
  slug: string;
}

export default function EventList({
  events,
  departmentId,
  departmentColor,
  slug,
}: EventListProps) {
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const upcoming = events.filter((e) => !isPast(new Date(e.start_date)) || isToday(new Date(e.start_date)));
  const past = events.filter((e) => isPast(new Date(e.start_date)) && !isToday(new Date(e.start_date)));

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Events</h3>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium
            text-white transition-all hover:opacity-90"
          style={{ backgroundColor: departmentColor }}
        >
          <Plus className="w-3.5 h-3.5" /> New Event
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form
          action={handleCreate}
          className="bg-card rounded-2xl border border-border p-4 space-y-3 animate-fade-in"
        >
          <input type="hidden" name="department_id" value={departmentId} />
          <input type="hidden" name="slug" value={slug} />
          <input
            name="title"
            placeholder="Event title"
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
            <div className="flex-1 min-w-[160px]">
              <label className="text-[11px] font-medium text-muted block mb-1">
                Start Date & Time
              </label>
              <input
                type="datetime-local"
                name="start_date"
                required
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="text-[11px] font-medium text-muted block mb-1">
                End Date & Time
              </label>
              <input
                type="datetime-local"
                name="end_date"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-muted">
            <input type="checkbox" name="all_day" value="true" className="rounded" />
            All day event
          </label>
          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={isPending}
              className="px-4 py-2 rounded-xl text-xs font-medium text-white
                transition-all hover:opacity-90 disabled:opacity-50"
              style={{ backgroundColor: departmentColor }}
            >
              {isPending ? "Saving..." : "Add Event"}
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

      {/* Upcoming events */}
      <div>
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
          Upcoming
        </h4>
        {upcoming.length === 0 && (
          <p className="text-sm text-muted py-4 text-center">No upcoming events</p>
        )}
        <div className="space-y-2">
          {upcoming.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              color={departmentColor}
              onDelete={() => handleDelete(event.id)}
            />
          ))}
        </div>
      </div>

      {/* Past events */}
      {past.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">
            Past
          </h4>
          <div className="space-y-2 opacity-60">
            {past.slice(0, 10).map((event) => (
              <EventCard
                key={event.id}
                event={event}
                color={departmentColor}
                onDelete={() => handleDelete(event.id)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EventCard({
  event,
  color,
  onDelete,
}: {
  event: Event;
  color: string;
  onDelete: () => void;
}) {
  const start = new Date(event.start_date);
  const dateLabel = isToday(start)
    ? "Today"
    : isTomorrow(start)
      ? "Tomorrow"
      : format(start, "EEE, MMM d");

  return (
    <div className="group flex items-start gap-4 p-4 rounded-xl bg-card border border-border hover:shadow-sm transition-all">
      <div
        className="flex flex-col items-center justify-center w-12 h-12 rounded-xl text-white flex-shrink-0"
        style={{ backgroundColor: color }}
      >
        <span className="text-lg font-bold leading-none">
          {format(start, "d")}
        </span>
        <span className="text-[10px] font-medium uppercase">
          {format(start, "MMM")}
        </span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold">{event.title}</p>
        {event.description && (
          <p className="text-xs text-muted mt-0.5 line-clamp-2">
            {event.description}
          </p>
        )}
        <div className="flex items-center gap-3 mt-1.5 text-xs text-muted">
          <span className="flex items-center gap-1">
            <CalendarDays className="w-3 h-3" />
            {dateLabel}
          </span>
          {!event.all_day && (
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {format(start, "h:mm a")}
              {event.end_date && ` – ${format(new Date(event.end_date), "h:mm a")}`}
            </span>
          )}
          {event.all_day && (
            <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-purple-light text-purple">
              All day
            </span>
          )}
        </div>
      </div>
      <button
        onClick={onDelete}
        className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg
          hover:bg-red-50 dark:hover:bg-red-900/20 transition-all flex-shrink-0"
      >
        <Trash2 className="w-3.5 h-3.5 text-red-500" />
      </button>
    </div>
  );
}
