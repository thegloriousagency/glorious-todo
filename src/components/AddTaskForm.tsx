'use client'

import { useState, useEffect } from 'react'
import { useProjects } from '@/hooks/useTasks'

interface AddTaskFormProps {
  onAddTask: (title: string, project?: string, dueDate?: string) => Promise<void>
  disabled?: boolean
}

export default function AddTaskForm({ onAddTask, disabled }: AddTaskFormProps) {
  const [title, setTitle] = useState('')
  const [selectedProject, setSelectedProject] = useState('')
  const [newProject, setNewProject] = useState('')
  const [showNewProjectInput, setShowNewProjectInput] = useState(false)
  const [dueDate, setDueDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { projects, refetch: refetchProjects } = useProjects()

  // Load last used project from localStorage
  useEffect(() => {
    const lastProject = localStorage.getItem('lastUsedProject')
    if (lastProject) {
      setSelectedProject(lastProject)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim() || isSubmitting) return

    try {
      setIsSubmitting(true)
      
      // Determine which project to use
      let projectToUse = ''
      if (showNewProjectInput && newProject.trim()) {
        projectToUse = newProject.trim()
      } else if (selectedProject && selectedProject !== 'none') {
        projectToUse = selectedProject
      }
      
      await onAddTask(title, projectToUse || undefined, dueDate || undefined)
      
      // Save last used project to localStorage
      if (projectToUse) {
        localStorage.setItem('lastUsedProject', projectToUse)
      }
      
      // Clear inputs on success
      setTitle('')
      setNewProject('')
      setShowNewProjectInput(false)
      setDueDate('')
      
      // Refetch projects in case we added a new one
      refetchProjects()
    } catch (error) {
      // Error handling is done in the parent hook
      console.error('Failed to add task:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleProjectChange = (value: string) => {
    if (value === 'new') {
      setShowNewProjectInput(true)
      setSelectedProject('')
    } else {
      setShowNewProjectInput(false)
      setSelectedProject(value)
      setNewProject('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6">
      <div className="space-y-3">
        {/* Main input row */}
        <div className="flex gap-2">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Add a new task..."
            disabled={disabled || isSubmitting}
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
            autoFocus
          />
          <button
            type="submit"
            disabled={!title.trim() || disabled || isSubmitting}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Adding...' : 'Add'}
          </button>
        </div>

        {/* Project and Due Date row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Project selection */}
          <div className="flex gap-2 items-center">
            <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
              Project:
            </label>
          
          {showNewProjectInput ? (
            <div className="flex gap-2 flex-1">
              <input
                type="text"
                value={newProject}
                onChange={(e) => setNewProject(e.target.value)}
                placeholder="Enter project name..."
                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                type="button"
                onClick={() => setShowNewProjectInput(false)}
                className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
              >
                Cancel
              </button>
            </div>
          ) : (
            <select
              value={selectedProject}
              onChange={(e) => handleProjectChange(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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

           {/* Due Date selection */}
           <div className="flex gap-2 items-center">
             <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
               Due date:
             </label>
             <input
               type="date"
               value={dueDate}
               onChange={(e) => setDueDate(e.target.value)}
               className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
             />
           </div>
         </div>
       </div>
     </form>
   )
} 