'use client'

import { useState } from 'react'
import { Task, getDueDateStatus } from '@/hooks/useTasks'

interface TaskItemProps {
  task: Task
  onComplete: (taskId: string) => Promise<void>
  onDelete: (taskId: string) => Promise<void>
  showDue?: boolean
}

export default function TaskItem({ task, onComplete, onDelete, showDue = true }: TaskItemProps) {
  const [isCompleting, setIsCompleting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  
  const dueDateStatus = getDueDateStatus(task.due_date || null)

  const handleComplete = async () => {
    if (isCompleting) return
    
    try {
      setIsCompleting(true)
      await onComplete(task.id)
    } catch (error) {
      console.error('Failed to complete task:', error)
    } finally {
      setIsCompleting(false)
    }
  }

  const handleDelete = async () => {
    if (isDeleting) return
    
    try {
      setIsDeleting(true)
      await onDelete(task.id)
    } catch (error) {
      console.error('Failed to delete task:', error)
      setIsDeleting(false) // Reset state only on error since successful delete removes the component
    }
  }

  const getDueBadge = () => {
    if (!showDue || dueDateStatus === 'none') return null

    const getBadgeClasses = () => {
      switch (dueDateStatus) {
        case 'overdue':
          return 'bg-rose-400 text-white'
        case 'today':
          return 'bg-amber-300 text-gray-900'
        case 'future':
          return 'bg-slate-300 text-gray-700'
        default:
          return 'bg-gray-200 text-gray-600'
      }
    }

    const getBadgeText = () => {
      switch (dueDateStatus) {
        case 'overdue':
          return 'Overdue'
        case 'today':
          return 'Due today'
        case 'future':
          return task.due_date ? new Date(task.due_date).toLocaleDateString() : ''
        default:
          return ''
      }
    }

    return (
      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getBadgeClasses()}`}>
        {getBadgeText()}
      </span>
    )
  }

  return (
    <div className={`group flex items-center gap-3 p-4 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all ${
      isCompleting || isDeleting ? 'opacity-60' : ''
    }`}>
      <input
        type="checkbox"
        checked={false}
        onChange={handleComplete}
        disabled={isCompleting || isDeleting}
        className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
      />
      
      <span className="flex-1 text-gray-900 select-none">
        {task.title}
      </span>

      {getDueBadge()}
      
      <button
        onClick={handleDelete}
        disabled={isCompleting || isDeleting}
        className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed focus:opacity-100"
        title="Delete task"
      >
        {isDeleting ? (
          <div className="w-5 h-5 animate-spin rounded-full border-2 border-gray-300 border-t-red-500"></div>
        ) : (
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        )}
      </button>
    </div>
  )
} 