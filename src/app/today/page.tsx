'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useToday, useTasks } from '@/hooks/useTasks'
import Navigation from '@/components/Navigation'
import ExpandableTaskItem from '@/components/ExpandableTaskItem'
import AddTaskForm from '@/components/AddTaskForm'

export default function TodayPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { groupedTasks, loading: tasksLoading, error, updateTask, completeTask, deleteTask } = useToday()
  const { addTask } = useTasks()
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
    }
  }, [user, authLoading, router])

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

  const projectNames = Object.keys(groupedTasks).sort()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Today</h1>
          <p className="text-gray-600">Tasks due today or overdue</p>
        </div>

        {/* Add Task Form */}
        <AddTaskForm onAddTask={addTask} disabled={tasksLoading} />

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Loading State */}
        {tasksLoading && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                  <div className="h-6 bg-gray-200 rounded mb-4"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Project Cards */}
        {!tasksLoading && projectNames.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {projectNames.map((projectName) => {
              const tasks = groupedTasks[projectName]
              return (
                <div
                  key={projectName}
                  className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden"
                >
                  {/* Project Header */}
                  <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      <span className="text-xl">
                        {projectName === 'General' ? '📝' : '📁'}
                      </span>
                      {projectName}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
                    </p>
                  </div>

                  {/* Tasks List */}
                  <div className="p-4">
                                         <div className="space-y-3">
                       {tasks.map((task) => (
                         <ExpandableTaskItem
                           key={task.id}
                           task={task}
                           onComplete={completeTask}
                           onDelete={deleteTask}
                           onUpdate={updateTask}
                           showDue={true}
                           showProject={true}
                           isExpanded={expandedTaskId === task.id}
                           onToggleExpanded={(taskId) => 
                             setExpandedTaskId(expandedTaskId === taskId ? null : taskId)
                           }
                         />
                       ))}
                     </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Empty State */}
        {!tasksLoading && projectNames.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🎉</div>
            <h2 className="text-xl font-medium text-gray-900 mb-2">You&apos;re clear for today!</h2>
            <p className="text-gray-600 mb-4">
              No tasks are due today or overdue. Great job staying on top of things!
            </p>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => router.push('/')}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Go to Inbox
              </button>
              <button
                onClick={() => router.push('/backlog')}
                className="inline-flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                View Backlog
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
} 