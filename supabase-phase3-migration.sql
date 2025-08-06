-- Phase 3: Add project column to todos table
ALTER TABLE todos ADD COLUMN IF NOT EXISTS project TEXT;

-- Create index for project filtering (optional but recommended for performance)
CREATE INDEX IF NOT EXISTS idx_todos_project ON todos(project);

-- Create composite index for user_id + project queries
CREATE INDEX IF NOT EXISTS idx_todos_user_project ON todos(user_id, project); 