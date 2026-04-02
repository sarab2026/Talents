-- Departments
create table departments (
  id         uuid primary key default gen_random_uuid(),
  name       text unique not null,
  slug       text unique not null,
  color      text not null
);

-- Todos
create table todos (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  priority      text not null default 'medium',
  completed     boolean not null default false,
  due_date      timestamptz,
  sort_order    int not null default 0,
  department_id uuid not null references departments(id) on delete cascade,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Events
create table events (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  description   text,
  start_date    timestamptz not null,
  end_date      timestamptz,
  all_day       boolean not null default false,
  department_id uuid not null references departments(id) on delete cascade,
  created_at    timestamptz not null default now()
);

-- Communications
create table communications (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  message       text not null,
  recipient     text,
  channel       text not null default 'email',
  status        text not null default 'draft',
  scheduled_for timestamptz,
  department_id uuid not null references departments(id) on delete cascade,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Indexes
create index idx_todos_department on todos(department_id);
create index idx_todos_due_date on todos(due_date);
create index idx_events_department on events(department_id);
create index idx_events_start_date on events(start_date);
create index idx_communications_department on communications(department_id);
create index idx_communications_status on communications(status);

-- Seed departments
insert into departments (name, slug, color) values
  ('Finances', 'finances', '#10B981'),
  ('Youth Ministry', 'youth-ministry', '#8B5CF6'),
  ('IT Team', 'it-team', '#14B8A6'),
  ('Software Systems', 'software-systems', '#6366F1'),
  ('Announcements', 'announcements', '#34D399');
