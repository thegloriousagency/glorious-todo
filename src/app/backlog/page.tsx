'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { useBacklog, useTasks } from '@/hooks/useTasks'
import Navigation from '@/components/Navigation'
import ExpandableTaskItem from '@/components/ExpandableTaskItem'

export default function BacklogPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const { 
    groupedTasks, 
    completedTasks, 
    hasMoreCompleted, 
    loadingCompleted,
    loading: tasksLoading, 
    error, 
    updateTask, 
    completeTask, 
    deleteTask, 
    loadMoreCompleted 
  } = useBacklog()
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null)

  // Debug logging for completed tasks
  useEffect(() => {
    if (error) {
      console.log('Backlog error state:', error)
    }
    if (completedTasks.length > 0) {
      console.log('Completed tasks loaded:', completedTasks.length)
    }
  }, [error, completedTasks])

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
  const allTasks = Object.values(groupedTasks).flat()

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Backlog</h1>
          <p className="text-gray-600">Organized tasks with projects or due dates</p>
        </div>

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

        {/* Tasks List */}
        {!tasksLoading && allTasks.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="divide-y divide-gray-200">
              {allTasks.map((task) => (
                <div key={task.id} className="p-4">
                  <ExpandableTaskItem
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
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!tasksLoading && allTasks.length === 0 && !error && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📋</div>
            <h2 className="text-xl font-medium text-gray-900 mb-2">No organized tasks yet</h2>
            <p className="text-gray-600 mb-2">
              Tasks with projects or due dates will appear here
            </p>
            <p className="text-gray-500 text-sm mb-4">
              Go to Inbox to capture tasks, then add projects or due dates to organize them
            </p>
            <button
              onClick={() => router.push('/')}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go to Inbox
            </button>
          </div>
        )}

        {/* Completed Tasks Section */}
        {completedTasks.length > 0 && (
          <div className="mt-12">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
              Completed Tasks
            </h2>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="divide-y divide-gray-200">
                {completedTasks.map((task) => (
                  <div key={task.id} className="p-4">
                    <ExpandableTaskItem
                      task={task}
                      onComplete={completeTask}
                      onDelete={deleteTask}
                      onUpdate={updateTask}
                      showDue={true}
                      showProject={true}
                      isExpanded={expandedTaskId === task.id}
                      onToggleExpanded={(expanded) => 
                        setExpandedTaskId(expanded ? task.id : null)
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
            
            {/* Load More Button */}
            {hasMoreCompleted && (
              <div className="mt-6 text-center">
                <button
                  onClick={loadMoreCompleted}
                  disabled={loadingCompleted}
                  className="inline-flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed text-gray-700 rounded-lg transition-colors"
                >
                  {loadingCompleted ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600 mr-2"></div>
                      Loading...
                    </>
                  ) : (
                    'Load More'
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
} 