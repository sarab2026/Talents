"use client";

import { useState } from "react";
import { CalendarDays, CheckSquare, Clock, MessageSquare } from "lucide-react";
import Calendar from "./Calendar";
import TodoList from "./TodoList";
import EventList from "./EventList";
import CommQueue from "./CommQueue";
import type { Todo, Event, Communication } from "@/lib/types";

interface DepartmentTabsProps {
  departmentId: string;
  departmentColor: string;
  slug: string;
  todos: Todo[];
  events: Event[];
  communications: Communication[];
}

const TABS = [
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "todos", label: "Tasks", icon: CheckSquare },
  { id: "events", label: "Events", icon: Clock },
  { id: "communications", label: "Communications", icon: MessageSquare },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function DepartmentTabs({
  departmentId,
  departmentColor,
  slug,
  todos,
  events,
  communications,
}: DepartmentTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("calendar");

  return (
    <div className="space-y-6">
      {/* Tab bar */}
      <div className="flex gap-1 bg-card rounded-2xl border border-border p-1.5 overflow-x-auto">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium
                transition-all duration-200 whitespace-nowrap flex-1 justify-center
                ${
                  active
                    ? "text-white shadow-sm"
                    : "text-muted hover:text-foreground hover:bg-card-hover"
                }`}
              style={active ? { backgroundColor: departmentColor } : undefined}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab content */}
      <div className="animate-fade-in">
        {activeTab === "calendar" && (
          <Calendar
            events={events}
            departmentId={departmentId}
            departmentColor={departmentColor}
            slug={slug}
          />
        )}
        {activeTab === "todos" && (
          <TodoList
            todos={todos}
            departmentId={departmentId}
            departmentColor={departmentColor}
            slug={slug}
          />
        )}
        {activeTab === "events" && (
          <EventList
            events={events}
            departmentId={departmentId}
            departmentColor={departmentColor}
            slug={slug}
          />
        )}
        {activeTab === "communications" && (
          <CommQueue
            communications={communications}
            departmentId={departmentId}
            departmentColor={departmentColor}
            slug={slug}
          />
        )}
      </div>
    </div>
  );
}
