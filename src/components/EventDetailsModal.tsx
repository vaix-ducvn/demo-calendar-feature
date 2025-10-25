import React from 'react'
import type { EventInput } from '@fullcalendar/core'

interface Employee {
  id: string
  name: string
  title: string
  checked: boolean
}

interface EventDetailsModalProps {
  isOpen: boolean
  onClose: () => void
  onEdit: () => void
  onDelete: (eventId: string) => void
  event: EventInput | null
  employees: Employee[]
}

const EventDetailsModal: React.FC<EventDetailsModalProps> = ({
  isOpen,
  onClose,
  onEdit,
  onDelete,
  event,
  employees,
}) => {
  if (!isOpen || !event) return null

  const assignedEmployee = employees.find(emp => emp.id === event.resourceId)

  const formatDate = (dateString: string | Date) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatTime = (dateString: string | Date) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getDuration = () => {
    if (!event.start || !event.end) return 'Unknown duration'

    const start = new Date(event.start as string)
    const end = new Date(event.end as string)
    const durationMs = end.getTime() - start.getTime()

    const hours = Math.floor(durationMs / (1000 * 60 * 60))
    const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60))

    if (hours === 0) {
      return `${minutes} minutes`
    } else if (minutes === 0) {
      return `${hours} hour${hours > 1 ? 's' : ''}`
    } else {
      return `${hours} hour${hours > 1 ? 's' : ''} ${minutes} minutes`
    }
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this event?')) {
      onDelete(event.id as string)
      onClose()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose()
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      handleDelete()
    }
  }

  return (
    <div
      className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'
      onClick={onClose}
      onKeyDown={handleKeyDown}
      tabIndex={-1}>
      <div
        className='bg-white rounded-lg p-6 w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto shadow-2xl'
        onClick={e => e.stopPropagation()}>
        <div className='flex justify-between items-start mb-6'>
          <div className='flex-1 pr-4'>
            <h2 className='text-2xl font-bold text-gray-900 mb-2'>
              {event.title}
            </h2>
            {assignedEmployee && (
              <p className='text-gray-600'>
                Assigned to{' '}
                <span className='font-medium'>{assignedEmployee.name}</span>
                <span className='text-sm text-gray-500 ml-1'>
                  ({assignedEmployee.title})
                </span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className='text-gray-400 hover:text-gray-600 text-2xl font-bold shrink-0'
            aria-label='Close'>
            ×
          </button>
        </div>

        <div className='space-y-4'>
          {/* Event Color Indicator */}
          <div className='flex items-center space-x-3'>
            <div
              className='w-4 h-4 rounded-full border border-gray-300'
              style={{ backgroundColor: event.backgroundColor || '#3b82f6' }}
            />
            <span className='text-sm text-gray-600'>Event Color</span>
          </div>

          {/* Date and Time Information */}
          <div className='bg-gray-50 rounded-lg p-4 space-y-3'>
            <div>
              <h3 className='text-sm font-medium text-gray-700 mb-1'>Date</h3>
              <p className='text-gray-900'>
                {event.start
                  ? formatDate(event.start as string)
                  : 'Unknown date'}
              </p>
            </div>

            <div className='grid grid-cols-2 gap-4'>
              <div>
                <h3 className='text-sm font-medium text-gray-700 mb-1'>
                  Start Time
                </h3>
                <p className='text-gray-900'>
                  {event.start ? formatTime(event.start as string) : 'Unknown'}
                </p>
              </div>
              <div>
                <h3 className='text-sm font-medium text-gray-700 mb-1'>
                  End Time
                </h3>
                <p className='text-gray-900'>
                  {event.end ? formatTime(event.end as string) : 'Unknown'}
                </p>
              </div>
            </div>

            <div>
              <h3 className='text-sm font-medium text-gray-700 mb-1'>
                Duration
              </h3>
              <p className='text-gray-900'>{getDuration()}</p>
            </div>
          </div>

          {/* Event ID (for debugging/reference) */}
          {event.id && (
            <div className='text-xs text-gray-500'>Event ID: {event.id}</div>
          )}
        </div>

        {/* Action Buttons */}
        <div className='flex justify-between items-center pt-6 mt-6 border-t border-gray-200'>
          <button
            onClick={handleDelete}
            className='px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors'>
            Delete Event
          </button>
          <div className='flex space-x-3'>
            <button
              onClick={onClose}
              className='px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors'>
              Close
            </button>
            <button
              onClick={onEdit}
              className='px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors'>
              Edit Event
            </button>
          </div>
        </div>

        {/* Keyboard Shortcuts Info */}
        <div className='mt-4 pt-4 border-t border-gray-200'>
          <div className='text-xs text-gray-500 space-y-1'>
            <p>
              <kbd className='px-1 bg-gray-100 rounded'>Esc</kbd> Close
            </p>
            <p>
              <kbd className='px-1 bg-gray-100 rounded'>Delete</kbd> Delete
              event
            </p>
            <p>
              <kbd className='px-1 bg-gray-100 rounded'>Enter</kbd> Edit event
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EventDetailsModal
