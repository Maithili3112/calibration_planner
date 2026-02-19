"use client"

import { useEffect, useReducer, useState } from "react"
import axios from "axios"
import { Plus, Trash2, Filter, Search, User } from "lucide-react"
import { NavLink, Outlet, useNavigate } from "react-router-dom"
const initialState = {
  instruments: [],
  search: "",
  status: "All Statuses",
  department: "All Departments",
}

function reducer(state, action) {
  switch (action.type) {
    case "SET_INSTRUMENTS":
      return { ...state, instruments: action.payload }
    case "SET_SEARCH":
      return { ...state, search: action.payload }
    case "SET_STATUS":
      return { ...state, status: action.payload }
    case "SET_DEPARTMENT":
      return { ...state, department: action.payload }
    default:
      return state
  }
}

const Inst = () => {
  const [state, dispatch] = useReducer(reducer, initialState)
  const navigate = useNavigate()
  const [message, setMessage] = useState("")
  const [messageType, setMessageType] = useState("success")
  const [instruments, setInstruments] = useState([]);
  const [technicians, setTechnicians] = useState([]);

  // Helper to determine status and next due date
  const getNextDueDate = (calibrationDate, frequencyMonths) => {
    if (!calibrationDate || !frequencyMonths) return null
    const lastCalDate = new Date(calibrationDate)
    const nextDueDate = new Date(lastCalDate)
    nextDueDate.setMonth(nextDueDate.getMonth() + Number.parseInt(frequencyMonths))
    return nextDueDate
  }
  const determineStatus = (calibrationDate, frequencyMonths) => {
    const nextDueDate = getNextDueDate(calibrationDate, frequencyMonths)
    if (!nextDueDate) return "Unknown"
    const today = new Date()
    const daysUntilDue = Math.ceil((nextDueDate - today) / (1000 * 60 * 60 * 24))
    if (daysUntilDue < 0) return "Overdue"
    if (daysUntilDue <= 30) return "Due Soon"
    return "OK"
  }

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) return

    axios
      .get("http://localhost:8000/api/instruments/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => {
        // Deduplicate by serial_number
        const uniqueInstruments = [];
        const seenSerials = new Set();
        for (const inst of res.data) {
          if (!seenSerials.has(inst.serial_number)) {
            uniqueInstruments.push(inst);
            seenSerials.add(inst.serial_number);
          }
        }
        dispatch({ type: "SET_INSTRUMENTS", payload: uniqueInstruments })
        setInstruments(uniqueInstruments)
      })
      .catch((err) => {
        if (err.response?.status === 401) {
          window.location.href = "/login"
        } else {
          console.error("Error fetching instruments:", err)
        }
      })

    axios
      .get("http://localhost:8000/api/technicians/", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(res => setTechnicians(res.data))
  }, [])

  const filteredInstruments = state.instruments.filter((inst) => {
    const matchSearch =
      (inst.serial_number?.toLowerCase() || "").includes(state.search.toLowerCase()) ||
      (inst.model?.toLowerCase() || "").includes(state.search.toLowerCase()) ||
      (inst.manufacturer?.toLowerCase() || "").includes(state.search.toLowerCase()) ||
      (inst.technician?.toLowerCase() || "").includes(state.search.toLowerCase())

    const matchStatus =  state.status === "All Statuses" ||
    (inst.status?.toLowerCase() === state.status.toLowerCase())

    const matchDept = state.department === "All Departments" || inst.department === state.department

    return matchSearch && matchStatus && matchDept
  })

  const departments = [...new Set(state.instruments.map(inst => inst.department))];
  const departmentCounts = departments.map(dept => state.instruments.filter(inst => inst.department === dept).length);
  const barData = {
    labels: departments,
    datasets: [
      {
        label: "Instruments",
        data: departmentCounts,
        backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4"],
        borderColor: ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4"],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  };

  const handleDelete = async (instrumentId, serialNumber) => {
    // Confirm deletion
    if (!window.confirm(`Are you sure you want to delete instrument ${serialNumber}? This action cannot be undone.`)) {
      return
    }

    try {
      const token = localStorage.getItem("token")
      await axios.delete(`http://localhost:8000/api/instruments/${instrumentId}/`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      // Remove the deleted instrument from local state
      dispatch({
        type: "SET_INSTRUMENTS",
        payload: state.instruments.filter((inst) => inst.id !== instrumentId),
      })

      alert("Instrument deleted successfully!")
    } catch (error) {
      console.error("Error deleting instrument:", error)
      alert("Failed to delete instrument. Please try again.")
    }
  }

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-8  min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Instrument Management</h1>
          <p className="text-gray-600">Add, edit, and manage calibration instruments</p>
        </div>
        <div className="flex space-x-3">
          <NavLink
            to="addtech"
            className={({ isActive }) =>
              isActive
                ? "bg-gradient-to-tl from-yellow-500 via-red-500 to-pink-500 text-white px-6 py-3 rounded-lg flex items-center text-sm font-medium hover:shadow-xl transition transform hover:scale-105"
                : "text-gray-700 px-6 py-3 rounded-lg flex items-center text-sm font-medium hover:shadow-xl transition transform hover:scale-105 ring-1"
            }
          >
            {" "}
            <User className="w-4 h-4 mr-2" /> Add Technician
          </NavLink>
          <NavLink
            to="addinstruments"
            className={({ isActive }) =>
              isActive
                ? "bg-gradient-to-tl from-yellow-500 via-red-500 to-pink-500 text-white px-6 py-3 rounded-lg flex items-center text-sm font-medium hover:shadow-xl transition transform hover:scale-105"
                : "text-gray-700 px-6 py-3 rounded-lg flex items-center text-sm font-medium hover:shadow-xl transition transform hover:scale-105 ring-1"
            }
          >
            {" "}
            <Plus className="w-4 h-4 mr-2" />
            Add Instrument
          </NavLink>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-8 rounded-2xl shadow-md space-y-6">
        <div className="flex items-center space-x-3 mb-4">
          <Filter className="w-6 h-6 text-gray-700" />
          <h2 className="text-2xl font-bold text-gray-800">Filters</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {/* Search */}
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Search</label>
            <div className="relative">
              <input
                type="text"
                placeholder="Search by serial, model..."
                className="w-full p-4 border-2 border-gray-200 rounded-xl pl-12 focus:outline-none"
                value={state.search}
                onChange={(e) => dispatch({ type: "SET_SEARCH", payload: e.target.value })}
              />
              <Search className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Status</label>
            <select
              className="w-full p-4 border-2 border-gray-200 rounded-xl"
              value={state.status}
              onChange={(e) => dispatch({ type: "SET_STATUS", payload: e.target.value })}
            >
              <option>All Statuses</option>
              <option>OK</option>
              <option>Overdue</option>
              <option>Due Soon</option>
            </select>
          </div>

          {/* Department */}
          <div>
            <label className="block text-sm font-semibold mb-2 text-gray-700">Department</label>
            <select
              className="w-full p-4 border-2 border-gray-200 rounded-xl"
              value={state.department}
              onChange={(e) => dispatch({ type: "SET_DEPARTMENT", payload: e.target.value })}
            >
              <option>All Departments</option>
              <option>Electronics Lab</option>
              <option>Quality Control</option>
              <option>Production Floor</option>
            </select>
          </div>
        </div>
      </div>
      <Outlet />
      {/* Table */}
      <div className="bg-white p-8 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Instruments ({filteredInstruments.length})</h2>
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-left">
            <thead className="text-gray-700 border-b-2 border-gray-100 bg-gray-50">
              <tr>
                <th className="py-4 px-4 font-semibold">Serial Number</th>
                <th className="py-4 px-4 font-semibold">Model</th>
                <th className="py-4 px-4 font-semibold">Department</th>
                <th className="py-4 px-4 font-semibold">Technician</th>
                <th className="py-4 px-4 font-semibold">Frequency</th>
                <th className="py-4 px-4 font-semibold">Next Due</th>
                <th className="py-4 px-4 font-semibold">Status</th>
                <th className="py-4 px-4 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredInstruments.map((item, index) => (
                <tr key={index} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50 transition">
                  <td className="py-4 px-4 font-bold text-gray-900">{item.serial_number}</td>
                  <td className="py-4 px-4">
                    <div className="font-semibold text-gray-900">{item.model}</div>
                    <div className="text-sm text-gray-500">{item.manufacturer}</div>
                  </td>
                  <td className="py-4 px-4 text-gray-700">{item.department}</td>
                  <td className="py-4 px-4 text-gray-700">{item.technician}</td>
                  <td className="py-4 px-4 text-gray-700">{item.frequency}</td>
                  <td className="py-4 px-4 text-gray-700">{item.calibration_date}</td>
                  <td className="py-4 px-4">
                 <span
  className={`${
    item.status === 'OK'
      ? 'bg-green-100 text-green-800'
      : item.status === 'Due Soon'
      ? 'bg-yellow-100 text-yellow-800'
      : 'bg-red-100 text-red-800'
  } inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide rounded-full shadow-sm transition-all duration-300`}
>
  <span
    className={`w-2 h-2 rounded-full ${
      item.status === 'OK'
        ? 'bg-green-500'
        : item.status === 'Due Soon'
        ? 'bg-yellow-500'
        : 'bg-red-500'
    }`}
  ></span>
  {item.status}
</span>

                  </td>
                  <td className="py-4 px-4">
                    <div className="flex space-x-2">
                      <button
                        className="border-2 border-gray-300 px-3 py-2 rounded-lg hover:border-red-400 hover:bg-red-50 transition"
                        onClick={() => handleDelete(item.id, item.serial_number)}
                        title="Delete instrument"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredInstruments.length === 0 && (
                <tr>
                  <td colSpan="8" className="py-12 text-center text-gray-500 text-lg">
                    <div className="flex flex-col items-center space-y-3">
                      <Filter className="w-12 h-12 text-gray-300" />
                      <span>No instruments found.</span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {message && (
        <div
          className={`text-center text-sm px-4 py-2 rounded-md mb-2
            ${messageType === "success" ? "bg-green-100 text-green-700" : ""}
            ${messageType === "error" ? "bg-red-100 text-red-700" : ""}
          `}
        >
          {message}
        </div>
      )}
    </div>
  )
}

export default Inst
