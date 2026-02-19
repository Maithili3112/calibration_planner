"use client"

import { useState, useEffect } from "react"
import { ChevronLeft, ChevronRight, Download } from "lucide-react"
import axios from "axios"

function Cal() {
  const [instruments, setInstruments] = useState([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchInstruments()
  }, [])

  const fetchInstruments = async () => {
    try {
      setLoading(true)
      setError(null)
      const token = localStorage.getItem("token")

      if (!token) {
        setError("Authentication token not found. Please log in.")
        setLoading(false)
        return
      }

      const response = await axios.get("http://localhost:8000/api/instruments/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      // Deduplicate by serial_number and use backend data only
      const uniqueInstruments = [];
      const seenSerials = new Set();
      for (const inst of response.data) {
        if (!seenSerials.has(inst.serial_number)) {
          uniqueInstruments.push(inst);
          seenSerials.add(inst.serial_number);
        }
      }
      setInstruments(uniqueInstruments)
    } catch (err) {
      console.error("Error fetching instruments:", err)
      setError("Failed to fetch instruments data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const getCalendarEvents = () => {
    const events = {}
    instruments.forEach((instrument) => {
      const dateKey = instrument.calibration_date
      if (dateKey && !events[dateKey]) {
        events[dateKey] = []
      }
      if (dateKey) {
        events[dateKey].push(instrument)
      }
    })
    return Object.entries(events).map(([date, instruments]) => ({
      date,
      instruments,
    }))
  }

  const getMonthCalendar = () => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()
    const firstDay = new Date(year, month, 1)
    const startDate = new Date(firstDay)
    startDate.setDate(startDate.getDate() - firstDay.getDay())

    const days = []
    const currentDay = new Date(startDate)

    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay))
      currentDay.setDate(currentDay.getDate() + 1)
    }

    return days
  }

  const getEventsForDate = (date) => {
    // Format date as YYYY-MM-DD in local time
    const pad = (n) => n.toString().padStart(2, "0");
    const dateString = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    const events = getCalendarEvents();
    const event = events.find((e) => e.date === dateString);
    return event ? event.instruments : [];
  }

  const navigateMonth = (direction) => {
    const newDate = new Date(currentDate)
    if (direction === "prev") {
      newDate.setMonth(newDate.getMonth() - 1)
    } else {
      newDate.setMonth(newDate.getMonth() + 1)
    }
    setCurrentDate(newDate)
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "OK":
        return "bg-green-100 text-green-800 border-green-300"
      case "Due Soon":
        return "bg-yellow-100 text-yellow-800 border-yellow-300"
      case "Overdue":
        return "bg-red-100 text-red-800 border-red-300"
      default:
        return "bg-gray-100 text-gray-800 border-gray-300"
    }
  }

  const exportCalendar = () => {
    const events = getCalendarEvents()
    const csvContent = [
      "Date,Serial Number,Model,Department,Technician,Status",
      ...events.flatMap((event) =>
        event.instruments.map(
          (inst) =>
            `${event.date},${inst.serial_number},${inst.model},${inst.department},${inst.responsible_technician || inst.technician},${inst.status}`,
        ),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `calibration-schedule-${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Fixed: Added the missing refreshData function
  const refreshData = () => {
    fetchInstruments()
  }

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading calibration schedule...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-gray-50 min-h-screen p-4 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg">
          <div className="text-red-500 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Error Loading Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshData}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-gray-50 min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white border border-gray-200 rounded-xl shadow-lg">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigateMonth("prev")}
                  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <ChevronLeft className="h-4 w-4 text-gray-600" />
                </button>
                <h3 className="text-2xl font-bold text-gray-800">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h3>
                <button
                  onClick={() => navigateMonth("next")}
                  className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                </button>
              </div>
              <div className="flex gap-2">
                
                <button
                  onClick={() => setCurrentDate(new Date())}
                  className="px-4 py-2 bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white rounded-lg shadow-lg hover:shadow-xl transition-colors duration-300 transform hover:scale-105 hover:-translate-y-1 flex items-center gap-2 text-sm font-medium"
                >
                  Today
                </button>
                <button
                  onClick={exportCalendar}
                  className="px-4 py-2 bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white rounded-lg shadow-lg hover:shadow-xl transition-colors duration-300 transform hover:scale-105 hover:-translate-y-1 flex items-center gap-2 text-sm font-medium"
                >
                  <Download className="h-4 w-4" />
                  Export
                </button>
              </div>
            </div>

            
            

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-2">
              {/* Day Headers */}
              {dayNames.map((day) => (
                <div key={day} className="p-2 text-center font-semibold text-sm text-gray-600 border-b border-gray-200">
                  {day}
                </div>
              ))}

              {/* Calendar Days */}
              {getMonthCalendar().map((date, index) => {
                const events = getEventsForDate(date)
                const isCurrentMonth = date.getMonth() === currentDate.getMonth()
                const isToday = date.toDateString() === new Date().toDateString()

                return (
                  <div
                    key={index}
                    className={`min-h-[120px] p-2 border border-gray-200 rounded-lg transition-colors hover:shadow-md ${
                      !isCurrentMonth ? "bg-gray-50 text-gray-400" : "bg-white"
                    } ${isToday ? "ring-2 ring-blue-500 bg-blue-50" : ""}`}
                  >
                    <div className={`text-sm font-bold mb-2 ${isToday ? "text-blue-600" : ""}`}>{date.getDate()}</div>
                    <div className="space-y-1">
                      {events.slice(0, 3).map((instrument, eventIndex) => (
                        <div
                          key={eventIndex}
                          className={`text-xs p-1.5 rounded-md border ${getStatusColor(instrument.status)}`}
                          title={`${instrument.serial_number} - ${instrument.model} (${instrument.manufacturer})`}
                        >
                          <div className="font-semibold truncate">{instrument.serial_number}</div>
                          <div className="truncate opacity-80">{instrument.department}</div>
                        </div>
                      ))}
                      {events.length > 3 && (
                        <div className="text-xs text-gray-500 font-medium bg-gray-100 rounded px-2 py-1">
                          +{events.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cal
