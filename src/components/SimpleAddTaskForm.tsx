'use client'

import { useState } from 'react'

interface SimpleAddTaskFormProps {
  onAddTask: (title: string) => Promise<void>
  disabled?: boolean
}

export default function SimpleAddTaskForm({ onAddTask, disabled }: SimpleAddTaskFormProps) {
  const [title, setTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!title.trim() || isSubmitting) return

    try {
      setIsSubmitting(true)
      await onAddTask(title)
      setTitle('') // Clear input on success
    } catch (error) {
      // Error handling is done in the parent hook
      console.error('Failed to add task:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6">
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
    </form>
  )
} 