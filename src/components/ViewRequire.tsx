import React, { useState, useRef, useEffect } from 'react'
import FullCalendar from '@fullcalendar/react'
import resourceTimeGridPlugin from '@fullcalendar/resource-timegrid'
import resourceTimelinePlugin from '@fullcalendar/resource-timeline'
import interactionPlugin from '@fullcalendar/interaction'
import type {
  EventClickArg,
  EventDropArg,
  EventApi,
  ViewMountArg,
  DateSelectArg,
  EventInput,
} from '@fullcalendar/core'
import { employeesList, events as initialEvents } from '../data/data-require-7'
import DateRangeSidebar from './DateRangeSidebar'
import EventModal from './EventModal'
import EventDetailsModal from './EventDetailsModal'
import useKeyboardShortcuts from '../hooks/useKeyboardShortcuts'

const ViewRequire: React.FC = () => {
  const calendarRef = useRef<FullCalendar>(null)
  const [startDate, setStartDate] = useState<Date | null>(new Date())
  const [endDate, setEndDate] = useState<Date | null>(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  )
  const [view, setView] = useState('require7')

  // Employee state
  const [employees, setEmployees] = useState(employeesList)

  // Events state
  const [events, setEvents] = useState<EventInput[]>(initialEvents)

  // Modal states
  const [isEventModalOpen, setIsEventModalOpen] = useState(false)
  const [isEventDetailsModalOpen, setIsEventDetailsModalOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<EventInput | null>(null)
  const [modalDefaultStart, setModalDefaultStart] = useState<Date | undefined>()
  const [modalDefaultEnd, setModalDefaultEnd] = useState<Date | undefined>()

  // Event CRUD handlers
  const handleCreateEvent = (eventData: EventInput) => {
    setEvents(prev => [...prev, eventData])
  }

  const handleUpdateEvent = (eventData: EventInput) => {
    setEvents(prev =>
      prev.map(event => (event.id === eventData.id ? eventData : event))
    )
  }

  const handleDeleteEvent = (eventId: string) => {
    setEvents(prev => prev.filter(event => event.id !== eventId))
  }

  // Modal handlers
  const openCreateEventModal = (start?: Date, end?: Date) => {
    setSelectedEvent(null)
    setModalDefaultStart(start)
    setModalDefaultEnd(end)
    setIsEventModalOpen(true)
  }

  const openEditEventModal = () => {
    setIsEventDetailsModalOpen(false)
    setIsEventModalOpen(true)
  }

  const closeEventModal = () => {
    setIsEventModalOpen(false)
    setSelectedEvent(null)
    setModalDefaultStart(undefined)
    setModalDefaultEnd(undefined)
  }

  const closeEventDetailsModal = () => {
    setIsEventDetailsModalOpen(false)
    setSelectedEvent(null)
  }

  // Date/Time slot selection handler
  const handleDateSelect = (selectInfo: DateSelectArg) => {
    const selectedEmployee = employees.find(emp => emp.checked)
    if (!selectedEmployee) {
      alert('Please select at least one employee first')
      return
    }

    openCreateEventModal(selectInfo.start, selectInfo.end)
  }

  const handleEventClick = (info: EventClickArg) => {
    const eventData: EventInput = {
      id: info.event.id,
      title: info.event.title,
      start: info.event.start?.toISOString(),
      end: info.event.end?.toISOString(),
      resourceId: info.event.getResources()[0]?.id,
      backgroundColor: info.event.backgroundColor,
    }
    setSelectedEvent(eventData)
    setIsEventDetailsModalOpen(true)
  }

  const handleEventDrop = (info: EventDropArg) => {
    console.log(`Event moved to ${info.event.start}`)
    // Update the event in state
    const updatedEvent: EventInput = {
      id: info.event.id,
      title: info.event.title,
      start: info.event.start?.toISOString(),
      end: info.event.end?.toISOString(),
      resourceId: info.event.getResources()[0]?.id,
      backgroundColor: info.event.backgroundColor,
    }
    handleUpdateEvent(updatedEvent)
  }

  const handleEventResize = (info: { event: EventApi }) => {
    console.log(`Event resized. New end time: ${info.event.end}`)
    // Update the event in state
    const updatedEvent: EventInput = {
      id: info.event.id,
      title: info.event.title,
      start: info.event.start?.toISOString(),
      end: info.event.end?.toISOString(),
      resourceId: info.event.getResources()[0]?.id,
      backgroundColor: info.event.backgroundColor,
    }
    handleUpdateEvent(updatedEvent)
  }

  const handleStartDateChange = (date: Date | null) => {
    setStartDate(date)

    if (date && endDate) {
      // If start date equals end date, increase end date by 1 day
      if (date.getTime() === endDate.getTime()) {
        const newEndDate = new Date(date)
        newEndDate.setDate(newEndDate.getDate() + 1)
        setEndDate(newEndDate)
        console.log(
          'Auto-adjusted: End date increased by 1 day because it matched start date'
        )
      }
      // If start date is after end date, set end date to start date + 1
      else if (date > endDate) {
        const newEndDate = new Date(date)
        newEndDate.setDate(newEndDate.getDate() + 1)
        setEndDate(newEndDate)
        console.log(
          'Auto-adjusted: End date set to start date + 1 because start date was after end date'
        )
      }
    }
  }

  const handleEndDateChange = (date: Date | null) => {
    setEndDate(date)

    if (date && startDate) {
      // If end date equals start date, decrease start date by 1 day
      if (date.getTime() === startDate.getTime()) {
        const newStartDate = new Date(date)
        newStartDate.setDate(newStartDate.getDate() - 1)
        setStartDate(newStartDate)
        console.log(
          'Auto-adjusted: Start date decreased by 1 day because it matched end date'
        )
      }
      // If end date is before start date, set start date to end date - 1
      else if (date < startDate) {
        const newStartDate = new Date(date)
        newStartDate.setDate(newStartDate.getDate() - 1)
        setStartDate(newStartDate)
        console.log(
          'Auto-adjusted: Start date set to end date - 1 because end date was before start date'
        )
      }
    }
  }

  const handleEmployeeToggle = (employeeId: string) => {
    setEmployees(prev =>
      prev.map(emp =>
        emp.id === employeeId ? { ...emp, checked: !emp.checked } : emp
      )
    )
    console.log('Employee toggled:', employeeId)
  }

  const handleViewChange = (viewInfo: ViewMountArg) => {
    // Get the actual view name from the view title or type
    let newViewName = 'require7' // default
    if (
      viewInfo.view.title?.includes('8.1') ||
      viewInfo.view.type === 'resourceTimeline'
    ) {
      newViewName = 'require8_1'
    } else if (
      viewInfo.view.title?.includes('7') ||
      viewInfo.view.type === 'resourceTimeGrid'
    ) {
      newViewName = 'require7'
    }
    setView(viewInfo.view.type)
    console.log('View changed to:', newViewName, 'Type:', viewInfo.view.type)
  }

  // Keyboard shortcuts
  useKeyboardShortcuts({
    shortcuts: [
      {
        key: 'n',
        ctrlKey: true,
        callback: () => {
          if (!isEventModalOpen && !isEventDetailsModalOpen) {
            openCreateEventModal()
          }
        },
      },
      {
        key: 'Delete',
        callback: () => {
          if (selectedEvent && isEventDetailsModalOpen) {
            handleDeleteEvent(selectedEvent.id as string)
            closeEventDetailsModal()
          }
        },
      },
      {
        key: 'Backspace',
        callback: () => {
          if (selectedEvent && isEventDetailsModalOpen) {
            handleDeleteEvent(selectedEvent.id as string)
            closeEventDetailsModal()
          }
        },
      },
      {
        key: 'Enter',
        callback: () => {
          if (selectedEvent && isEventDetailsModalOpen) {
            openEditEventModal()
          }
        },
      },
    ],
    enabled: !isEventModalOpen, // Disable when modal is open to allow normal typing
  })

  const numberDays =
    startDate && endDate
      ? Math.ceil(
          (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
        )
      : 7

  // Filter events to only show those for selected employees
  const filteredEvents = events.filter(event =>
    employees.find(emp => emp.id === event.resourceId && emp.checked)
  )

  // Update calendar when date range changes
  useEffect(() => {
    if (calendarRef.current && startDate) {
      const calendarApi = calendarRef.current.getApi()
      calendarApi.gotoDate(startDate)
    }
  }, [startDate, endDate])

  return (
    <div className='h-screen flex overflow-hidden'>
      {/* Sidebar - Fixed */}
      <div>
        <DateRangeSidebar
          startDate={startDate}
          endDate={endDate}
          onStartDateChange={handleStartDateChange}
          onEndDateChange={handleEndDateChange}
          employees={employees}
          onEmployeeToggle={handleEmployeeToggle}
          view={view}
        />
      </div>

      {/* Main Calendar Area - Fixed container, scrolling inside calendar */}
      <div className='flex-1 p-4'>
        <FullCalendar
          ref={calendarRef}
          plugins={[
            resourceTimeGridPlugin,
            resourceTimelinePlugin,
            interactionPlugin,
          ]}
          timeZone='UTC'
          initialView={view}
          initialDate={startDate || new Date()}
          headerToolbar={{
            left: 'prev,next',
            center: 'title',
            right: 'require7,require8_1',
          }}
          views={{
            require7: {
              type: 'resourceTimeGrid',
              duration: {
                days: numberDays,
              },
              slotMinTime: '07:00:00',
              slotMaxTime: '18:00:00',
              slotDuration: '00:15:00',
              slotLabelInterval: '01:00:00',
              buttonText: 'Require7 + 8.2',
            },
            require8_1: {
              type: 'resourceTimeline',
              duration: { days: numberDays },
              slotDuration: { days: 1 },
              slotLabelFormat: {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              },
              height: 'auto',
              buttonText: 'Require8.1',
            },
            // require8_2: {
            //   type: 'resourceTimeGrid',
            //   slotMinTime: '07:00:00',
            //   slotMaxTime: '18:00:00',
            //   slotDuration: '00:15:00',
            //   slotLabelInterval: '01:00:00',
            //   buttonText: 'Require8.2',
            // },
          }}
          resources={employees
            .filter(emp => emp.checked)
            .map(emp => ({ ...emp, title: emp.name }))}
          events={filteredEvents}
          height={view === 'require7' ? 'calc(100vh - 2rem)' : 'auto'}
          selectable={true}
          selectMirror={true}
          editable={true}
          droppable={true}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          select={handleDateSelect}
          viewDidMount={handleViewChange}
          validRange={{
            start: startDate || undefined,
            end: endDate || undefined,
          }}
          businessHours={{
            daysOfWeek: [1, 2, 3, 4, 5],
            startTime: '07:00',
            endTime: '18:00',
          }}
        />
      </div>

      {/* Event Modal */}
      <EventModal
        isOpen={isEventModalOpen}
        onClose={closeEventModal}
        onSave={selectedEvent ? handleUpdateEvent : handleCreateEvent}
        onDelete={selectedEvent ? handleDeleteEvent : undefined}
        event={selectedEvent}
        employees={employees}
        defaultStart={modalDefaultStart}
        defaultEnd={modalDefaultEnd}
      />

      {/* Event Details Modal */}
      <EventDetailsModal
        isOpen={isEventDetailsModalOpen}
        onClose={closeEventDetailsModal}
        onEdit={openEditEventModal}
        onDelete={handleDeleteEvent}
        event={selectedEvent}
        employees={employees}
      />
    </div>
  )
}

export default ViewRequire
