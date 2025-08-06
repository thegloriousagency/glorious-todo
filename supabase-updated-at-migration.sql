-- Migration to add updated_at column to todos table
-- Run this in Supabase SQL Editor

-- Add updated_at column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'todos' AND column_name = 'updated_at') THEN
        ALTER TABLE public.todos ADD COLUMN updated_at timestamptz DEFAULT now();
    END IF;
END $$;

-- Create trigger to automatically update updated_at on row changes
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Drop trigger if it exists and recreate it
DROP TRIGGER IF EXISTS update_todos_updated_at ON public.todos;
CREATE TRIGGER update_todos_updated_at
    BEFORE UPDATE ON public.todos
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Set updated_at for existing rows to their created_at value
UPDATE public.todos 
SET updated_at = created_at 
WHERE updated_at IS NULL;

-- Create index for better performance on completed tasks queries
CREATE INDEX IF NOT EXISTS idx_todos_updated_at ON public.todos(updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_todos_status_updated_at ON public.todos(status, updated_at DESC); 