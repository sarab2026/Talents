export interface Department {
  id: string;
  name: string;
  slug: string;
  color: string;
}

export interface Todo {
  id: string;
  title: string;
  description: string | null;
  priority: "urgent" | "high" | "medium" | "low";
  completed: boolean;
  due_date: string | null;
  sort_order: number;
  department_id: string;
  created_at: string;
  updated_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  all_day: boolean;
  department_id: string;
  created_at: string;
}

export interface Communication {
  id: string;
  title: string;
  message: string;
  recipient: string | null;
  channel: "email" | "text" | "announcement";
  status: "draft" | "scheduled" | "sent";
  scheduled_for: string | null;
  department_id: string;
  created_at: string;
  updated_at: string;
}
