-- Stage 2: Add due_date support to todos table
ALTER TABLE public.todos ADD COLUMN IF NOT EXISTS due_date DATE;

-- Create index for due date queries (performance optimization)
CREATE INDEX IF NOT EXISTS idx_todos_due_date ON todos(due_date);

-- Create composite index for user_id + due_date queries (for Today view)
CREATE INDEX IF NOT EXISTS idx_todos_user_due_date ON todos(user_id, due_date);

-- Create composite index for user_id + status + due_date (for comprehensive queries)
CREATE INDEX IF NOT EXISTS idx_todos_user_status_due_date ON todos(user_id, status, due_date); 