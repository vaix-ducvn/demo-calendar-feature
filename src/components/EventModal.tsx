import React, { useState, useEffect } from 'react'
import type { EventInput } from '@fullcalendar/core'

interface Employee {
  id: string
  name: string
  title: string
  checked: boolean
}

interface EventModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (event: EventInput) => void
  onDelete?: (eventId: string) => void
  event?: EventInput | null
  employees: Employee[]
  defaultStart?: Date
  defaultEnd?: Date
}

const predefinedColors = [
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Green', value: '#10b981' },
  { name: 'Purple', value: '#8b5cf6' },
  { name: 'Orange', value: '#f59e0b' },
  { name: 'Cyan', value: '#06b6d4' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Indigo', value: '#6366f1' },
]

const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  onDelete,
  event,
  employees,
  defaultStart,
  defaultEnd,
}) => {
  const [formData, setFormData] = useState({
    title: '',
    resourceId: '',
    start: '',
    end: '',
    backgroundColor: '#3b82f6',
  })
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (event) {
        // Editing existing event
        setIsEditing(true)
        setFormData({
          title: event.title || '',
          resourceId: event.resourceId || '',
          start: formatDateTimeLocal(new Date(event.start as string)),
          end: formatDateTimeLocal(new Date(event.end as string)),
          backgroundColor: event.backgroundColor || '#3b82f6',
        })
      } else {
        // Creating new event
        setIsEditing(false)
        const startTime = defaultStart || new Date()
        const endTime =
          defaultEnd || new Date(startTime.getTime() + 60 * 60 * 1000) // 1 hour later

        setFormData({
          title: '',
          resourceId:
            employees.find(emp => emp.checked)?.id || employees[0]?.id || '',
          start: formatDateTimeLocal(startTime),
          end: formatDateTimeLocal(endTime),
          backgroundColor: '#3b82f6',
        })
      }
    }
  }, [isOpen, event, employees, defaultStart, defaultEnd])

  const formatDateTimeLocal = (date: Date): string => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (
      !formData.title.trim() ||
      !formData.resourceId ||
      !formData.start ||
      !formData.end
    ) {
      alert('Please fill in all required fields')
      return
    }

    const startDate = new Date(formData.start)
    const endDate = new Date(formData.end)

    if (endDate <= startDate) {
      alert('End time must be after start time')
      return
    }

    const eventData: EventInput = {
      id: event?.id || `event_${Date.now()}`,
      title: formData.title,
      resourceId: formData.resourceId,
      start: startDate.toISOString(),
      end: endDate.toISOString(),
      backgroundColor: formData.backgroundColor,
    }

    onSave(eventData)
    onClose()
  }

  const handleDelete = () => {
    if (event?.id && onDelete) {
      if (confirm('Are you sure you want to delete this event?')) {
        onDelete(event.id as string)
        onClose()
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    }
  }

  if (!isOpen) return null

  return (
    <div
      className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'
      onClick={onClose}
      onKeyDown={handleKeyDown}>
      <div
        className='bg-white rounded-lg p-6 w-full max-w-md mx-4 max-h-[90vh] overflow-y-auto'
        onClick={e => e.stopPropagation()}>
        <div className='flex justify-between items-center mb-4'>
          <h2 className='text-xl font-semibold'>
            {isEditing ? 'Edit Event' : 'Create New Event'}
          </h2>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700 text-2xl font-bold'
            aria-label='Close'>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          <div>
            <label
              htmlFor='title'
              className='block text-sm font-medium text-gray-700 mb-1'>
              Event Title *
            </label>
            <input
              type='text'
              id='title'
              name='title'
              value={formData.title}
              onChange={handleInputChange}
              className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              placeholder='Enter event title'
              autoFocus
              required
            />
          </div>

          <div>
            <label
              htmlFor='resourceId'
              className='block text-sm font-medium text-gray-700 mb-1'>
              Assign to Employee *
            </label>
            <select
              id='resourceId'
              name='resourceId'
              value={formData.resourceId}
              onChange={handleInputChange}
              className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
              required>
              <option value=''>Select an employee</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} - {emp.title}
                </option>
              ))}
            </select>
          </div>

          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div>
              <label
                htmlFor='start'
                className='block text-sm font-medium text-gray-700 mb-1'>
                Start Time *
              </label>
              <input
                type='datetime-local'
                id='start'
                name='start'
                value={formData.start}
                onChange={handleInputChange}
                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                required
              />
            </div>

            <div>
              <label
                htmlFor='end'
                className='block text-sm font-medium text-gray-700 mb-1'>
                End Time *
              </label>
              <input
                type='datetime-local'
                id='end'
                name='end'
                value={formData.end}
                onChange={handleInputChange}
                className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500'
                required
              />
            </div>
          </div>

          <div>
            <label className='block text-sm font-medium text-gray-700 mb-2'>
              Event Color
            </label>
            <div className='flex flex-wrap gap-2'>
              {predefinedColors.map(color => (
                <button
                  key={color.value}
                  type='button'
                  onClick={() =>
                    setFormData(prev => ({
                      ...prev,
                      backgroundColor: color.value,
                    }))
                  }
                  className={`w-8 h-8 rounded-full border-2 ${
                    formData.backgroundColor === color.value
                      ? 'border-gray-800 scale-110'
                      : 'border-gray-300'
                  } transition-all`}
                  style={{ backgroundColor: color.value }}
                  title={color.name}
                />
              ))}
            </div>
          </div>

          <div className='flex justify-between items-center pt-4'>
            <div>
              {isEditing && onDelete && (
                <button
                  type='button'
                  onClick={handleDelete}
                  className='px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500'>
                  Delete Event
                </button>
              )}
            </div>
            <div className='flex space-x-3'>
              <button
                type='button'
                onClick={onClose}
                className='px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500'>
                Cancel
              </button>
              <button
                type='submit'
                className='px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'>
                {isEditing ? 'Update Event' : 'Create Event'}
              </button>
            </div>
          </div>
        </form>

        <div className='mt-4 pt-4 border-t border-gray-200'>
          <div className='text-xs text-gray-500 space-y-1'>
            <p>
              <kbd className='px-1 bg-gray-100 rounded'>Esc</kbd> Close modal
            </p>
            <p>
              <kbd className='px-1 bg-gray-100 rounded'>Ctrl+N</kbd> New event
              (when modal closed)
            </p>
            <p>
              <kbd className='px-1 bg-gray-100 rounded'>Delete</kbd> Delete
              selected event
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventModal
