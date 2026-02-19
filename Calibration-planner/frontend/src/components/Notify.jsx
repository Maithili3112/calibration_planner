"use client"

import { useEffect, useState } from "react"
import axios from "axios"

const getNextDueDate = (calibrationDate, frequencyMonths) => {
  if (!calibrationDate || !frequencyMonths) return null
  const lastCalDate = new Date(calibrationDate)
  const nextDueDate = new Date(lastCalDate)
  nextDueDate.setMonth(nextDueDate.getMonth() + Number.parseInt(frequencyMonths))
  return nextDueDate
}

const fetchNotifications = async () => {
  const token = localStorage.getItem("token")

  if (!token) {
    throw new Error("Authentication token not found")
  }

  const response = await axios.get("http://localhost:8000/api/instruments/", {
    headers: { Authorization: `Bearer ${token}` },
  })

  const instruments = response.data
  // Deduplicate by serial_number
  const uniqueInstruments = [];
  const seenSerials = new Set();
  for (const inst of instruments) {
    if (!seenSerials.has(inst.serial_number)) {
      uniqueInstruments.push(inst);
      seenSerials.add(inst.serial_number);
    }
  }
  // Only show notifications for Due Soon or Overdue (using backend status)
  const notifications = uniqueInstruments
    .filter((instrument) => instrument.status === "Due Soon" || instrument.status === "Overdue")
    .map((instrument) => {
      let priority, message
      if (instrument.status === "Overdue") {
        priority = "HIGH"
        message = `${instrument.serial_number} is overdue for calibration`
      } else if (instrument.status === "Due Soon") {
        priority = "MEDIUM"
        message = `${instrument.serial_number} is due for calibration soon`
      }
      return {
        id: instrument.serial_number,
        instrumentId: instrument.id,
        priority,
        status: instrument.status,
        message,
        model: `${instrument.model} (${instrument.manufacturer})`,
        department: instrument.department,
        technician: instrument.technician,
        dueDate: instrument.calibration_date,
        notes: instrument.notes || "No additional notes",
        frequency: instrument.frequency,
        instrument: instrument, // Keep full instrument data for update
      }
    })
  return notifications
}

const markComplete = async (instrumentId, frequency) => {
  const token = localStorage.getItem("token")
  if (!token) throw new Error("Authentication token not found")

  await axios.patch(
    `http://localhost:8000/api/instruments/${instrumentId}/`,
    {
      complete_calibration: true,
      frequency: frequency
    },
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  )
}

const NotificationCard = ({ notification, onMarkComplete }) => (
  <div
  className={`border rounded-xl p-6 mb-4 flex flex-col sm:flex-row sm:items-start sm:justify-between ${
    notification.priority === "MEDIUM"
      ? "bg-yellow-50 border-yellow-200"
      : "bg-red-50 border-red-200"
  }`}
>
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg">⚠️</span>
        <span className="font-bold text-gray-900">{notification.id}</span>
        <span className={` text-white text-xs font-semibold rounded px-2 py-0.5 ${
    notification.priority === "MEDIUM"?"bg-yellow-600":"bg-red-600"}`}>{notification.priority}</span>
        <span className={`${
    notification.priority === "MEDIUM"?"bg-yellow-600":"bg-red-600"} text-white text-xs font-semibold rounded px-2 py-0.5`}>{notification.status}</span>
      </div>
      <div className="mb-2 text-gray-800">{notification.message}</div>
      <div className="text-sm mb-1">
        <span className="font-semibold">Model:</span> {notification.model}
      </div>
      <div className="text-sm mb-1">
        <span className="font-semibold">Department:</span> {notification.department}
      </div>
      <div className="text-sm mb-1">
        <span className="font-semibold">Technician:</span> {notification.technician}
      </div>
      <div className="text-sm mb-1">
        <span className="font-semibold">Due Date:</span> {notification.dueDate}
      </div>
      <div className="text-sm mb-1">
        <span className="font-semibold">Notes:</span> {notification.notes}
      </div>
    </div>
    <div className="flex flex-row gap-2 mt-4 sm:mt-0 sm:flex-col sm:items-end">
      <button
        className="px-5 py-2
    bg-white/90
    text-gray-900
    font-semibold
    rounded-lg
    border border-gray-300
    shadow-sm
    transition-all duration-200
    hover:bg-gray-100
    hover:shadow-md
    focus:outline-none focus:ring-2 focus:ring-gray-400
    active:bg-gray-200
    "
        type="button"
        onClick={() => onMarkComplete(notification.instrumentId, notification.frequency)}
        title="Mark calibration as completed today"
      >
         Mark Complete
      </button>
    </div>
  </div>
)

const ActiveNotifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [completingIds, setCompletingIds] = useState(new Set())

  const loadNotifications = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchNotifications()
      setNotifications(data)
    } catch (err) {
      console.error("Error fetching notifications:", err)
      setError("Failed to load notifications")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadNotifications()
  }, [])

  const handleMarkComplete = async (instrumentId, frequency) => {
    // Prevent double-clicking
    if (completingIds.has(instrumentId)) {
      return
    }

    try {
      setCompletingIds((prev) => new Set(prev).add(instrumentId))

      

      await markComplete(instrumentId, frequency)

      // Remove the notification immediately (optimistic update)
      setNotifications((prev) => prev.filter((n) => n.instrumentId !== instrumentId))

      // Show success feedback with proper next due date calculation
      const today = new Date()
      const nextDueDate = getNextDueDate(today, frequency)

      console.log("🎉 SUCCESS: Calibration marked complete!")
      console.log("📅 Completion date:", today.toLocaleDateString())
      console.log("📆 Next due date:", nextDueDate.toLocaleDateString())
    } catch (err) {
      console.error(" Failed to mark complete:", err)
      alert(` Failed to mark calibration complete: ${err.response?.data?.detail || err.message}`)
    } finally {
      setCompletingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(instrumentId)
        return newSet
      })
    }
  }

  if (error) {
    return (
      <div className="p-4 sm:p-8">
        <div className="text-red-600 bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="font-semibold mb-2">Error Loading Notifications</h3>
          <p>{error}</p>
          <button
            onClick={loadNotifications}
            className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 sm:p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Active Notifications ({notifications.length})</h2>
        <p className="mb-2 text-gray-600">Current alerts and reminders for your instruments</p>
       
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading notifications...</span>
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-8 bg-green-50 border border-green-200 rounded-lg">
          <div className="text-green-600 text-4xl mb-2">🎉</div>
          <h3 className="text-lg font-semibold text-green-800 mb-1">All Caught Up!</h3>
          <p className="text-green-700">No instruments require immediate attention.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((n) => (
            <div key={n.id} className={completingIds.has(n.instrumentId) ? "opacity-50 pointer-events-none" : ""}>
              <NotificationCard notification={n} onMarkComplete={handleMarkComplete} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ActiveNotifications
