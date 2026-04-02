"use client";

import { useState, useTransition } from "react";
import {
  Plus,
  Trash2,
  Mail,
  MessageCircle,
  Megaphone,
  Send,
  Clock,
  FileEdit,
  ChevronDown,
} from "lucide-react";
import type { Communication } from "@/lib/types";
import {
  createCommunication,
  updateCommunicationStatus,
  deleteCommunication,
} from "@/actions/communications";
import { format } from "date-fns";

interface CommQueueProps {
  communications: Communication[];
  departmentId: string;
  departmentColor: string;
  slug: string;
}

const CHANNEL_ICONS: Record<string, React.ElementType> = {
  email: Mail,
  text: MessageCircle,
  announcement: Megaphone,
};

const STATUS_CONFIG: Record<string, { icon: React.ElementType; style: string }> = {
  draft: {
    icon: FileEdit,
    style: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
  },
  scheduled: {
    icon: Clock,
    style: "bg-purple-light text-purple dark:bg-purple-light dark:text-purple",
  },
  sent: {
    icon: Send,
    style: "bg-green-light text-green-dark dark:bg-green-light dark:text-green",
  },
};

export default function CommQueue({
  communications,
  departmentId,
  departmentColor,
  slug,
}: CommQueueProps) {
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [isPending, startTransition] = useTransition();

  const filtered =
    statusFilter === "all"
      ? communications
      : communications.filter((c) => c.status === statusFilter);

  const counts = {
    all: communications.length,
    draft: communications.filter((c) => c.status === "draft").length,
    scheduled: communications.filter((c) => c.status === "scheduled").length,
    sent: communications.filter((c) => c.status === "sent").length,
  };

  async function handleCreate(formData: FormData) {
    startTransition(async () => {
      await createCommunication(formData);
      setShowForm(false);
    });
  }

  async function handleStatusChange(id: string, newStatus: string) {
    startTransition(async () => {
      await updateCommunicationStatus(id, newStatus, slug);
    });
  }

  async function handleDelete(id: string) {
    startTransition(async () => {
      await deleteCommunication(id, slug);
    });
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Communications</h3>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium
            text-white transition-all hover:opacity-90"
          style={{ backgroundColor: departmentColor }}
        >
          <Plus className="w-3.5 h-3.5" /> New Message
        </button>
      </div>

      {/* Status filter */}
      <div className="inline-flex bg-card rounded-xl border border-border p-0.5">
        {(["all", "draft", "scheduled", "sent"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all capitalize
              ${
                statusFilter === s
                  ? "bg-purple text-white shadow-sm"
                  : "text-muted hover:text-foreground"
              }`}
          >
            {s} ({counts[s]})
          </button>
        ))}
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
            placeholder="Message subject / title"
            required
            autoFocus
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
              focus:outline-none focus:ring-2 focus:ring-purple/40"
          />
          <textarea
            name="message"
            placeholder="Message content"
            required
            rows={3}
            className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
              focus:outline-none focus:ring-2 focus:ring-purple/40 resize-none"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-medium text-muted block mb-1">
                Recipient
              </label>
              <input
                name="recipient"
                placeholder="Who is this for?"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-muted block mb-1">
                Channel
              </label>
              <select
                name="channel"
                defaultValue="email"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              >
                <option value="email">Email</option>
                <option value="text">Text Message</option>
                <option value="announcement">Announcement</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-muted block mb-1">
                Status
              </label>
              <select
                name="status"
                defaultValue="draft"
                className="w-full px-3 py-2 rounded-lg bg-background border border-border text-sm
                  focus:outline-none focus:ring-2 focus:ring-purple/40"
              >
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="sent">Sent</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-medium text-muted block mb-1">
                Scheduled For
              </label>
              <input
                type="datetime-local"
                name="scheduled_for"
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
              {isPending ? "Saving..." : "Create Message"}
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

      {/* Communication list */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <p className="text-sm text-muted py-8 text-center">
            No communications found
          </p>
        )}
        {filtered.map((comm) => {
          const ChannelIcon = CHANNEL_ICONS[comm.channel] ?? Mail;
          const statusConf = STATUS_CONFIG[comm.status] ?? STATUS_CONFIG.draft;
          const StatusIcon = statusConf.icon;
          return (
            <div
              key={comm.id}
              className="group bg-card rounded-xl border border-border p-4 hover:shadow-sm transition-all"
            >
              <div className="flex items-start gap-3">
                <div
                  className="flex items-center justify-center w-9 h-9 rounded-lg flex-shrink-0"
                  style={{ backgroundColor: departmentColor + "18" }}
                >
                  <ChannelIcon className="w-4 h-4" style={{ color: departmentColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{comm.title}</p>
                      {comm.recipient && (
                        <p className="text-xs text-muted mt-0.5">
                          To: {comm.recipient}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span
                        className={`flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${statusConf.style}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {comm.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {comm.message}
                  </p>
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-3 text-[11px] text-muted">
                      <span className="capitalize">{comm.channel}</span>
                      {comm.scheduled_for && (
                        <span>
                          Scheduled: {format(new Date(comm.scheduled_for), "MMM d, h:mm a")}
                        </span>
                      )}
                      <span>
                        Created {format(new Date(comm.created_at), "MMM d")}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      {comm.status !== "sent" && (
                        <div className="relative">
                          <select
                            value={comm.status}
                            onChange={(e) =>
                              handleStatusChange(comm.id, e.target.value)
                            }
                            className="appearance-none bg-card-hover text-xs font-medium px-2.5 py-1 pr-6
                              rounded-lg cursor-pointer focus:outline-none"
                          >
                            <option value="draft">Draft</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="sent">Sent</option>
                          </select>
                          <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted pointer-events-none" />
                        </div>
                      )}
                      <button
                        onClick={() => handleDelete(comm.id)}
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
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
