'use client'

import { useState, useEffect, useRef } from 'react'
import { Task, getDueDateStatus, useProjects } from '@/hooks/useTasks'

interface ExpandableTaskItemProps {
  task: Task
  onComplete: (taskId: string) => Promise<void>
  onDelete: (taskId: string) => Promise<void>
  onUpdate: (taskId: string, updates: Partial<Pick<Task, 'title' | 'project' | 'due_date'>>) => Promise<void>
  showDue?: boolean
  showProject?: boolean
  isExpanded?: boolean
  onToggleExpanded?: (taskId: string) => void
}

export default function ExpandableTaskItem({ 
  task, 
  onComplete, 
  onDelete, 
  onUpdate, 
  showDue = true, 
  showProject = true,
  isExpanded = false,
  onToggleExpanded
}: ExpandableTaskItemProps) {
  const [isCompleting, setIsCompleting] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [selectedProject, setSelectedProject] = useState(task.project || '')
  const [newProject, setNewProject] = useState('')
  const [showNewProjectInput, setShowNewProjectInput] = useState(false)
  const [dueDate, setDueDate] = useState(task.due_date || '')
  const taskRef = useRef<HTMLDivElement>(null)
  
  const dueDateStatus = getDueDateStatus(task.due_date || null)
  const { projects, refetch: refetchProjects } = useProjects()

  // Handle click outside to collapse
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (taskRef.current && !taskRef.current.contains(event.target as Node)) {
        if (isExpanded && onToggleExpanded) {
          onToggleExpanded(task.id)
        }
      }
    }

    if (isExpanded) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isExpanded, onToggleExpanded, task.id])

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
      setIsDeleting(false)
    }
  }

  const handleTaskClick = () => {
    if (onToggleExpanded && !isExpanded) {
      onToggleExpanded(task.id)
    }
  }

  const handleProjectChange = async (value: string) => {
    if (value === 'new') {
      setShowNewProjectInput(true)
      setSelectedProject('')
    } else {
      setShowNewProjectInput(false)
      setSelectedProject(value)
      
      // Save instantly
      const projectValue = value === 'none' ? null : value
      await onUpdate(task.id, { project: projectValue })
    }
  }

  const handleNewProjectSubmit = async () => {
    if (newProject.trim()) {
      setSelectedProject(newProject.trim())
      setShowNewProjectInput(false)
      
      // Save instantly
      await onUpdate(task.id, { project: newProject.trim() })
      
      // Refetch projects for future use
      refetchProjects()
      setNewProject('')
    }
  }

  const handleDueDateChange = async (value: string) => {
    setDueDate(value)
    
    // Save instantly
    await onUpdate(task.id, { due_date: value || null })
  }

  const getCompactProjectBadge = () => {
    if (!showProject || !task.project) return null
    
    return (
      <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
        📁 {task.project}
      </span>
    )
  }

  const getCompactDueBadge = () => {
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
      <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full ${getBadgeClasses()}`}>
        📅 {getBadgeText()}
      </span>
    )
  }

  return (
    <div 
      ref={taskRef}
      className={`transition-all duration-200 ${
        isExpanded 
          ? 'bg-blue-50 border-blue-200 shadow-md' 
          : 'bg-white border-gray-200 hover:border-gray-300'
      } border rounded-lg ${isCompleting || isDeleting ? 'opacity-60' : ''}`}
    >
      {/* Main task row */}
      <div 
        className={`flex items-center gap-3 p-4 ${!isExpanded ? 'cursor-pointer' : ''}`}
        onClick={!isExpanded ? handleTaskClick : undefined}
      >
        <input
          type="checkbox"
          checked={task.status === 'done'}
          onChange={handleComplete}
          disabled={isCompleting || isDeleting || task.status === 'done'}
          className="w-5 h-5 text-blue-600 border-2 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={(e) => e.stopPropagation()}
        />
        
        <div className="flex-1 min-w-0">
          <div className={`select-none font-medium mb-1 ${
            task.status === 'done' 
              ? 'text-gray-500 line-through' 
              : 'text-gray-900'
          }`}>
            {task.title}
          </div>
          
          {/* Compact badges when not expanded */}
          {!isExpanded && (showProject || showDue) && (
            <div className="flex items-center gap-2">
              {getCompactProjectBadge()}
              {getCompactDueBadge()}
            </div>
          )}
        </div>

        {/* Delete button only when expanded */}
        {isExpanded && (
          <button
            onClick={handleDelete}
            disabled={isCompleting || isDeleting}
            className="p-2 text-gray-400 hover:text-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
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
        )}
      </div>

      {/* Expanded editing section */}
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-blue-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
            {/* Project selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project
              </label>
              {showNewProjectInput ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newProject}
                    onChange={(e) => setNewProject(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleNewProjectSubmit()
                      } else if (e.key === 'Escape') {
                        setShowNewProjectInput(false)
                        setNewProject('')
                      }
                    }}
                    placeholder="Enter project name..."
                    className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    autoFocus
                  />
                  <button
                    onClick={handleNewProjectSubmit}
                    className="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => {
                      setShowNewProjectInput(false)
                      setNewProject('')
                    }}
                    className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <select
                  value={selectedProject}
                  onChange={(e) => handleProjectChange(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="none">No project</option>
                  {projects.map((project) => (
                    <option key={project} value={project}>
                      {project}
                    </option>
                  ))}
                  <option value="new">+ Add new project</option>
                </select>
              )}
            </div>

            {/* Due date selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Due date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => handleDueDateChange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
} 