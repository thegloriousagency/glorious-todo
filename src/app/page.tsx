'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useTasks } from '@/hooks/useTasks'
import { supabase, testConnection } from '@/lib/supabase'
import SimpleAddTaskForm from '@/components/SimpleAddTaskForm'
import ExpandableTaskItem from '@/components/ExpandableTaskItem'
import Navigation from '@/components/Navigation'

export default function InboxPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { tasks, loading: tasksLoading, error, addTask, updateTask, completeTask, deleteTask } = useTasks()
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

  // Test Supabase connection when user is authenticated
  useEffect(() => {
    if (user) {
      testConnection()
    }
  }, [user])

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Inbox</h1>
          <p className="text-gray-600">Your immediate tasks and quick captures</p>
        </div>
        {/* Add Task Form */}
        <SimpleAddTaskForm onAddTask={(title) => addTask(title)} disabled={tasksLoading} />

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {tasksLoading && tasks.length === 0 && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200">
                  <div className="w-5 h-5 bg-gray-200 rounded"></div>
                  <div className="flex-1 h-4 bg-gray-200 rounded"></div>
                  <div className="w-5 h-5 bg-gray-200 rounded"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Task List */}
        {!tasksLoading && tasks.length > 0 && (
                    <div className="space-y-3">
            {tasks.map((task) => (
              <ExpandableTaskItem
                key={task.id}
                task={task}
                onComplete={completeTask}
                onDelete={deleteTask}
                onUpdate={updateTask}
                showDue={false}
                showProject={false}
                isExpanded={expandedTaskId === task.id}
                onToggleExpanded={(taskId) => 
                  setExpandedTaskId(expandedTaskId === taskId ? null : taskId)
                }
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!tasksLoading && tasks.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📥</div>
            <h2 className="text-xl font-medium text-gray-900 mb-2">Inbox is empty</h2>
            <p className="text-gray-600 mb-2">
              Quickly capture new tasks here without projects or due dates.
            </p>
            <p className="text-gray-500 text-sm">
              Add a project or due date to move tasks to the Backlog.
            </p>
          </div>
        )}

        {/* Task Count */}
        {tasks.length > 0 && (
          <div className="mt-6 text-center text-sm text-gray-500">
            {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'} in your inbox
          </div>
        )}
      </main>
    </div>
  )
}
