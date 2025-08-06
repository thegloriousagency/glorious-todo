import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export interface Task {
  id: string
  user_id: string
  title: string
  status: 'inbox' | 'done'
  project?: string | null
  due_date?: string | null
  created_at: string
  updated_at?: string
}

export const useTasks = () => {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch tasks
  const fetchTasks = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'inbox')
        .is('project', null)
        .is('due_date', null)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase error fetching tasks:', error)
        throw error
      }
      setTasks(data || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch tasks'
      setError(errorMessage)
      console.error('Error fetching tasks:', err)
      console.error('Error details:', JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
    }
  }

  // Add task
  const addTask = async (title: string, project?: string, dueDate?: string) => {
    if (!user || !title.trim()) return

    try {
      setError(null)
      
      const newTask = {
        user_id: user.id,
        title: title.trim(),
        status: 'inbox' as const,
        project: project?.trim() || null,
        due_date: dueDate || null
      }

      const { data, error } = await supabase
        .from('todos')
        .insert(newTask)
        .select()
        .single()

      if (error) {
        console.error('Supabase error adding task:', error)
        throw error
      }
      
      // Optimistically add to local state
      setTasks(prev => [data, ...prev])
      return data
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to add task'
      setError(errorMessage)
      console.error('Error adding task:', err)
      console.error('Error details:', JSON.stringify(err, null, 2))
      throw err
    }
  }

  // Complete task (optimistic update)
  const completeTask = async (taskId: string) => {
    try {
      setError(null)
      
      // Optimistically remove from inbox since completed tasks don't belong there
      setTasks(prev => prev.filter(task => task.id !== taskId))

      const { error } = await supabase
        .from('todos')
        .update({ status: 'done' })
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        fetchTasks()
        throw error
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete task')
      console.error('Error completing task:', err)
    }
  }

  // Update task (optimistic update)
  const updateTask = async (taskId: string, updates: Partial<Pick<Task, 'title' | 'project' | 'due_date'>>) => {
    try {
      setError(null)
      
      // Optimistically update local state
      setTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      ))

      const { error } = await supabase
        .from('todos')
        .update(updates)
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        fetchTasks()
        throw error
      }

      // If the task now has a project or due_date, it should move to backlog, so refetch
      const updatedTask = { ...updates }
      if (updatedTask.project !== null || updatedTask.due_date !== null) {
        fetchTasks()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task')
      console.error('Error updating task:', err)
    }
  }

  // Delete task (optimistic update)
  const deleteTask = async (taskId: string) => {
    try {
      setError(null)
      
      // Optimistically remove from UI
      const originalTasks = tasks
      setTasks(prev => prev.filter(task => task.id !== taskId))

      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        setTasks(originalTasks)
        throw error
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task')
      console.error('Error deleting task:', err)
    }
  }

  // Fetch tasks when user changes
  useEffect(() => {
    if (user) {
      fetchTasks()
    } else {
      setTasks([])
      setLoading(false)
    }
  }, [user, fetchTasks])

  // Optional: Set up realtime subscription
  useEffect(() => {
    if (!user) return

    const channel = supabase
      .channel('todos-channel')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'todos',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchTasks() // Refetch on any change
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, fetchTasks])

  return {
    tasks,
    loading,
    error,
    addTask,
    updateTask,
    completeTask,
    deleteTask,
    refetch: fetchTasks
  }
}

// Hook for backlog functionality
export const useBacklog = () => {
  const { user } = useAuth()
  const [backlogTasks, setBacklogTasks] = useState<Task[]>([])
  const [completedTasks, setCompletedTasks] = useState<Task[]>([])
  const [completedPage, setCompletedPage] = useState(1)
  const [hasMoreCompleted, setHasMoreCompleted] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loadingCompleted, setLoadingCompleted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const COMPLETED_TASKS_PER_PAGE = 10

  // Fetch all unfinished tasks for backlog
  const fetchBacklogTasks = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .neq('status', 'done')
        .or('project.not.is.null,due_date.not.is.null')
        .order('due_date', { ascending: true, nullsFirst: false })
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase error fetching backlog tasks:', error)
        throw error
      }
      setBacklogTasks(data || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch backlog tasks'
      setError(errorMessage)
      console.error('Error fetching backlog tasks:', err)
      console.error('Error details:', JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
    }
  }

  const fetchCompletedTasks = async (page: number = 1, append: boolean = false) => {
    if (!user) return

    try {
      setLoadingCompleted(true)
      setError(null)

      const from = (page - 1) * COMPLETED_TASKS_PER_PAGE
      const to = from + COMPLETED_TASKS_PER_PAGE - 1

      const { data, error, count } = await supabase
        .from('todos')
        .select('*', { count: 'exact' })
        .eq('user_id', user.id)
        .eq('status', 'done')
        .order('created_at', { ascending: false })
        .range(from, to)

      if (error) {
        console.error('Supabase error fetching completed tasks:', error)
        throw error
      }
      
      const newTasks = data || []
      const totalCompleted = count || 0
      
      if (append) {
        setCompletedTasks(prev => [...prev, ...newTasks])
      } else {
        setCompletedTasks(newTasks)
      }
      
      setHasMoreCompleted(totalCompleted > page * COMPLETED_TASKS_PER_PAGE)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch completed tasks'
      setError(errorMessage)
      console.error('Error fetching completed tasks:', err)
      console.error('Error details:', JSON.stringify(err, null, 2))
    } finally {
      setLoadingCompleted(false)
    }
  }

  const loadMoreCompleted = () => {
    const nextPage = completedPage + 1
    setCompletedPage(nextPage)
    fetchCompletedTasks(nextPage, true)
  }

  // Group tasks by project
  const groupedTasks = backlogTasks.reduce((groups: Record<string, Task[]>, task) => {
    const projectName = task.project || 'General'
    if (!groups[projectName]) {
      groups[projectName] = []
    }
    groups[projectName].push(task)
    return groups
  }, {})

  // Complete task (optimistic update)
  const completeTask = async (taskId: string) => {
    try {
      setError(null)
      
      // Optimistically update task status in backlog list
      setBacklogTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, status: 'done' as const } : task
      ))

      const { error } = await supabase
        .from('todos')
        .update({ status: 'done' })
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        fetchBacklogTasks()
        throw error
      }

      // Refresh both lists to move task from active to completed
      await Promise.all([
        fetchBacklogTasks(),
        fetchCompletedTasks(1, false) // Reset to first page
      ])
      setCompletedPage(1) // Reset pagination
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete task')
      console.error('Error completing task:', err)
    }
  }

  // Delete task (optimistic update)
  const deleteTask = async (taskId: string) => {
    try {
      setError(null)
      
      // Optimistically remove from UI
      const originalTasks = backlogTasks
      setBacklogTasks(prev => prev.filter(task => task.id !== taskId))

      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        setBacklogTasks(originalTasks)
        throw error
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task')
      console.error('Error deleting task:', err)
    }
  }

  // Update task (optimistic update)
  const updateTask = async (taskId: string, updates: Partial<Pick<Task, 'title' | 'project' | 'due_date'>>) => {
    try {
      setError(null)
      
      // Optimistically update local state
      setBacklogTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      ))

      const { error } = await supabase
        .from('todos')
        .update(updates)
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        fetchBacklogTasks()
        throw error
      }

      // If the task no longer belongs in backlog (both project and due_date become null), refetch
      const updatedTask = { ...updates }
      if (updatedTask.project === null && updatedTask.due_date === null) {
        fetchBacklogTasks()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task')
      console.error('Error updating task:', err)
    }
  }

  // Fetch tasks when user changes
  useEffect(() => {
    if (user) {
      fetchBacklogTasks()
      fetchCompletedTasks()
    } else {
      setBacklogTasks([])
      setCompletedTasks([])
      setLoading(false)
    }
  }, [user, fetchBacklogTasks, fetchCompletedTasks])

  return {
    backlogTasks,
    groupedTasks,
    completedTasks,
    completedPage,
    hasMoreCompleted,
    loadingCompleted,
    loading,
    error,
    updateTask,
    completeTask,
    deleteTask,
    loadMoreCompleted,
    refetch: fetchBacklogTasks
  }
}

// Hook for project management
export const useProjects = () => {
  const { user } = useAuth()
  const [projects, setProjects] = useState<string[]>([])
  const [loading, setLoading] = useState(false)

  const fetchProjects = async () => {
    if (!user) return

    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('todos')
        .select('project')
        .eq('user_id', user.id)
        .not('project', 'is', null)

      if (error) throw error
      
      // Get unique project names
      const uniqueProjects = Array.from(
        new Set(data?.map(item => item.project).filter(Boolean))
      ).sort()
      
      setProjects(uniqueProjects)
    } catch (err) {
      console.error('Error fetching projects:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) {
      fetchProjects()
    }
  }, [user, fetchProjects])

  return {
    projects,
    loading,
    refetch: fetchProjects
  }
}

// Hook for Today page functionality
export const useToday = () => {
  const { user } = useAuth()
  const [todayTasks, setTodayTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Fetch tasks due today or earlier
  const fetchTodayTasks = async () => {
    if (!user) return

    try {
      setLoading(true)
      setError(null)
      
      const today = new Date().toISOString().split('T')[0] // YYYY-MM-DD format
      
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .eq('user_id', user.id)
        .neq('status', 'done')
        .lte('due_date', today)
        .not('due_date', 'is', null)
        .order('due_date', { ascending: true })
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Supabase error fetching today tasks:', error)
        throw error
      }
      setTodayTasks(data || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch today tasks'
      setError(errorMessage)
      console.error('Error fetching today tasks:', err)
      console.error('Error details:', JSON.stringify(err, null, 2))
    } finally {
      setLoading(false)
    }
  }

  // Group tasks by project
  const groupedTasks = todayTasks.reduce((groups: Record<string, Task[]>, task) => {
    const projectName = task.project || 'General'
    if (!groups[projectName]) {
      groups[projectName] = []
    }
    groups[projectName].push(task)
    return groups
  }, {})

  // Complete task (optimistic update)
  const completeTask = async (taskId: string) => {
    try {
      setError(null)
      
      // Optimistically remove from today view since completed tasks don't belong there
      setTodayTasks(prev => prev.filter(task => task.id !== taskId))

      const { error } = await supabase
        .from('todos')
        .update({ status: 'done' })
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        fetchTodayTasks()
        throw error
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete task')
      console.error('Error completing task:', err)
    }
  }

  // Delete task (optimistic update)
  const deleteTask = async (taskId: string) => {
    try {
      setError(null)
      
      // Optimistically remove from UI
      const originalTasks = todayTasks
      setTodayTasks(prev => prev.filter(task => task.id !== taskId))

      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        setTodayTasks(originalTasks)
        throw error
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete task')
      console.error('Error deleting task:', err)
    }
  }

  // Update task (optimistic update)
  const updateTask = async (taskId: string, updates: Partial<Pick<Task, 'title' | 'project' | 'due_date'>>) => {
    try {
      setError(null)
      
      // Optimistically update local state
      setTodayTasks(prev => prev.map(task => 
        task.id === taskId ? { ...task, ...updates } : task
      ))

      const { error } = await supabase
        .from('todos')
        .update(updates)
        .eq('id', taskId)

      if (error) {
        // Revert optimistic update on error
        fetchTodayTasks()
        throw error
      }

      // If the due date is changed, we might need to refetch to check if it still belongs in "today"
      if (updates.due_date !== undefined) {
        fetchTodayTasks()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task')
      console.error('Error updating task:', err)
    }
  }

  // Fetch tasks when user changes
  useEffect(() => {
    if (user) {
      fetchTodayTasks()
    } else {
      setTodayTasks([])
      setLoading(false)
    }
  }, [user, fetchTodayTasks])

  return {
    todayTasks,
    groupedTasks,
    loading,
    error,
    updateTask,
    completeTask,
    deleteTask,
    refetch: fetchTodayTasks
  }
}

// Utility function to get due date status
export const getDueDateStatus = (dueDate: string | null): 'none' | 'future' | 'today' | 'overdue' => {
  if (!dueDate) return 'none'
  
  const today = new Date().toISOString().split('T')[0]
  const due = new Date(dueDate).toISOString().split('T')[0]
  
  if (due < today) return 'overdue'
  if (due === today) return 'today'
  return 'future'
} 