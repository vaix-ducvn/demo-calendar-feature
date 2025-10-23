import React from 'react'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'

// Custom styles for date picker
const datePickerStyles = `
  .react-datepicker-custom {
    border: none !important;
    box-shadow: none !important;
    font-family: inherit !important;
  }
  .react-datepicker-custom .react-datepicker__header {
    background-color: #f8fafc !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }
  .react-datepicker-custom .react-datepicker__day--selected {
    background-color: #2563eb !important;
  }
  .react-datepicker-custom .react-datepicker__day--selected:hover {
    background-color: #1d4ed8 !important;
  }
`

interface DateRangeSidebarProps {
  startDate: Date | null
  endDate: Date | null
  onStartDateChange: (date: Date | null) => void
  onEndDateChange: (date: Date | null) => void
  employees?: { id: string; title: string; name: string; checked: boolean }[]
  onEmployeeToggle?: (employeeId: string) => void
  view?: string
}

const DateRangeSidebar: React.FC<DateRangeSidebarProps> = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  employees = [],
  onEmployeeToggle,
  view,
}) => {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: datePickerStyles }} />
      <div className='h-screen bg-white shadow-lg border-r border-gray-200 flex flex-col'>
        {/* Calendar Controls */}
        <div className='flex-1 overflow-y-auto p-6 space-y-8'>
          {/* Start Date Calendar */}
          <div className='bg-gray-50 p-4 rounded-lg border border-gray-200'>
            <DatePicker
              selected={startDate}
              onChange={onStartDateChange}
              inline
              className='w-full'
              calendarClassName='react-datepicker-custom'
            />
          </div>

          {/* End Date Calendar */}
          {view !== 'require8_2' && (
            <div className='bg-gray-50 p-4 rounded-lg border border-gray-200'>
              <DatePicker
                selected={endDate}
                onChange={onEndDateChange}
                inline
                className='w-full'
                calendarClassName='react-datepicker-custom'
                minDate={startDate || undefined}
              />
            </div>
          )}

          {/* Employee List */}
          {employees.length > 0 && (
            <div>
              <h3 className='text-lg font-semibold text-gray-700 mb-4'>
                Employees
              </h3>
              <div className='bg-gray-50 p-4 rounded-lg border border-gray-200'>
                <div className='space-y-3 max-h-64 overflow-y-auto'>
                  {employees.map(employee => (
                    <label
                      key={employee.id}
                      className='flex items-center space-x-3 cursor-pointer hover:bg-white rounded-md p-2 transition-colors'>
                      <input
                        type='checkbox'
                        checked={employee.checked}
                        onChange={() => onEmployeeToggle?.(employee.id)}
                        className='w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500 focus:ring-2'
                      />
                      <span className='text-gray-700 font-medium'>
                        {employee.name}
                      </span>
                    </label>
                  ))}
                </div>

                {/* Select All / Deselect All */}
                <div className='mt-4 pt-3 border-t border-gray-200'>
                  <div className='flex space-x-2'>
                    <button
                      onClick={() => {
                        employees.forEach(emp => {
                          if (!emp.checked) onEmployeeToggle?.(emp.id)
                        })
                      }}
                      className='flex-1 text-xs px-3 py-2 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors'>
                      Select All
                    </button>
                    <button
                      onClick={() => {
                        employees.forEach(emp => {
                          if (emp.checked) onEmployeeToggle?.(emp.id)
                        })
                      }}
                      className='flex-1 text-xs px-3 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors'>
                      Deselect All
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}

export default DateRangeSidebar
