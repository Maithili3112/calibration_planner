"use client"

import Select from "react-select"
import makeAnimated from "react-select/animated"
import { ClipboardPlus, AlertCircle } from "lucide-react"
import { useNavigate, useLocation } from "react-router-dom"
import { useState, useEffect, useReducer } from "react"
import axios from "axios"

const animatedComponents = makeAnimated()

// Initial form state
const initialState = {
  serialNumber: "",
  model: "",
  manufacturer: "",
  department: "",
  technician: "",
  frequency: "12",
  calibrationDate: "",
  notes: "",
  errors: {},
  isSubmitting: false,
  success: "", // Added success state
}

// Dropdown options
const departmentOptions = [
  { value: "Quality Control", label: "Quality Control" },
  { value: "Electronics Lab", label: "Electronics Lab" },
  { value: "Production Floor", label: "Production Floor" },
]

const frequencyOptions = [
  { value: "1", label: "1 month" },
  { value: "3", label: "3 months" },
  { value: "6", label: "6 months" },
  { value: "12", label: "12 months" },
  { value: "24", label: "24 months" },
  { value: "36", label: "36 months" },
]

// Reducer function
const formReducer = (state, action) => {
  switch (action.type) {
    case "SET_FIELD":
      // Clear error and success when user types
      const newErrors = { ...state.errors }
      delete newErrors[action.field]
      return {
        ...state,
        [action.field]: action.value,
        errors: newErrors,
        success: "", // Clear success message
      }
    case "SET_ERRORS":
      return { ...state, errors: action.errors }
    case "SET_SUBMITTING":
      return { ...state, isSubmitting: action.value }
    case "SET_SUCCESS": // Added case for success
      return { ...state, success: action.message }
    case "RESET_FORM":
      return initialState
    default:
      return state
  }
}

const AddInstrumentForm = () => {
  const [technicianOptions, setTechnicianOptions] = useState([])
  const location = useLocation()
  const editInstrument = location.state?.instrument

  const navigate = useNavigate()
  const [state, dispatch] = useReducer(
    formReducer,
    editInstrument
      ? {
          serialNumber: editInstrument.serial_number || "",
          model: editInstrument.model || "",
          manufacturer: editInstrument.manufacturer || "",
          department: editInstrument.department || "",
          technician: editInstrument.technician || "",
          frequency: String(editInstrument.frequency || "12"),
          calibrationDate: editInstrument.calibration_date || "",
          notes: editInstrument.notes || "",
          errors: {},
          isSubmitting: false,
          success: "", // Added success state
          id: editInstrument.id,
        }
      : initialState,
  )

  useEffect(() => {
    const token = localStorage.getItem("token")
    console.log("Fetched token:", token) // DEBUG

    if (!token) {
      console.error("No token found in localStorage")
    }
    axios
      .get("http://localhost:8000/api/technicians/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((response) => {
        const options = response.data.map((tech) => ({
          value: tech.name,
          label: tech.name,
          department: tech.department,
        }))
        setTechnicianOptions(options)
      })
      .catch((error) => {
        console.error("Error fetching technicians:", error)
      })
  }, [])

  // Form validation
  const validateForm = () => {
    const errors = {}

    if (!state.serialNumber.trim()) errors.serialNumber = "Serial number is required"
    if (!state.model.trim()) errors.model = "Model is required"
    if (!state.manufacturer.trim()) errors.manufacturer = "Manufacturer is required"
    if (!state.department) errors.department = "Department is required"
    if (!state.technician) errors.technician = "Technician is required"
    if (!state.calibrationDate) errors.calibrationDate = "Calibration date is required"

    dispatch({ type: "SET_ERRORS", errors })
    return Object.keys(errors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    dispatch({ type: "SET_SUBMITTING", value: true })

    const token = localStorage.getItem("token")
    if (!token) {
      dispatch({
        type: "SET_ERRORS",
        errors: { submit: "You must be logged in to add an instrument." },
      })
      dispatch({ type: "SET_SUBMITTING", value: false })
      return
    }

    try {
      if (state.id) {
        // Update existing instrument
        await axios.put(
          `http://localhost:8000/api/instruments/${state.id}/`,
          {
            serial_number: state.serialNumber,
            model: state.model,
            manufacturer: state.manufacturer,
            department: state.department,
            technician: state.technician,
            frequency: Number.parseInt(state.frequency),
            calibration_date: state.calibrationDate,
            notes: state.notes,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        )
        dispatch({ type: "SET_SUCCESS", message: "Instrument updated successfully!" }) // Updated success message
      } else {
        // Create new instrument
        await axios.post(
          "http://localhost:8000/api/instruments/",
          {
            serial_number: state.serialNumber,
            model: state.model,
            manufacturer: state.manufacturer,
            department: state.department,
            technician: state.technician,
            frequency: Number.parseInt(state.frequency),
            calibration_date: state.calibrationDate,
            notes: state.notes,
          },
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        )
        dispatch({ type: "SET_SUCCESS", message: "Instrument added successfully!" }) // Updated success message
      }
      dispatch({ type: "RESET_FORM" })
    } catch (error) {
      console.error("Error adding instrument:", error)
      dispatch({
        type: "SET_ERRORS",
        errors: { submit: "Failed to add instrument. Try again." },
      })
    } finally {
      dispatch({ type: "SET_SUBMITTING", value: false })
    }
  }

  // Handle cancel
  const handleCancel = () => {
    dispatch({ type: "RESET_FORM" })
    navigate("/instruments")
  }

  // Input styling helper
  const inputClass = (field) => {
    const base = "w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
    return `${base} ${state.errors[field] ? "border-red-500" : "border-gray-300"}`
  }

  // React-Select styling
  const selectStyles = {
    control: (provided, selectState) => ({
      ...provided,
      border: "1px solid #d1d5db",
      borderRadius: "0.375rem",
      padding: "0.125rem",
      boxShadow: "none",
      "&:hover": { borderColor: "#d1d5db" },
      "&:focus-within": {
        borderColor: "#ef4444",
        boxShadow: "0 0 0 2px rgba(239, 68, 68, 0.2)",
      },
    }),
    placeholder: (provided) => ({ ...provided, color: "#9ca3af" }),
    option: (provided, state) => ({
      ...provided,
      backgroundColor: state.isSelected ? "#ef4444" : state.isFocused ? "#f3f4f6" : "white",
      color: state.isSelected ? "white" : "#374151",
    }),
  }

  const handleEdit = (instrument) => {
    navigate("/addinstruments", { state: { instrument } })
  }

  return (
    <div className="min-h-screen  p-6 ">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow">
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <ClipboardPlus className="w-6 h-6 text-gray-700" />
          <h1 className="text-2xl font-bold bg-gradient-to-tl from-yellow-500 via-red-500 to-pink-500 text-transparent bg-clip-text">
            Add New Instrument
          </h1>
        </div>

        <p className="text-gray-500 mb-6">Enter the details for the new calibration instrument.</p>

        {/* Submit Error */}
        {state.errors.submit && (
          <div className="mb-6 p-4 rounded-lg border border-red-200 bg-red-50 text-red-800 flex items-center space-x-2">
            <AlertCircle className="h-4 w-4" />
            <span className="text-sm">{state.errors.submit}</span>
          </div>
        )}

        {/* Success Message */}
        {state.success && (
          <div className="mb-6 p-4 rounded-lg border border-green-200 bg-green-50 text-green-800">
            <span className="text-sm">{state.success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Serial Number & Model */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold mb-1">Serial Number </label>
              <input
                type="text"
                value={state.serialNumber}
                onChange={(e) => dispatch({ type: "SET_FIELD", field: "serialNumber", value: e.target.value })}
                className={inputClass("serialNumber")}
                disabled={state.isSubmitting}
                placeholder="e.g., DMM-001"
              />
              {state.errors.serialNumber && (
                <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {state.errors.serialNumber}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">Model </label>
              <input
                type="text"
                value={state.model}
                onChange={(e) => dispatch({ type: "SET_FIELD", field: "model", value: e.target.value })}
                className={inputClass("model")}
                disabled={state.isSubmitting}
                placeholder="e.g., Fluke 87V"
              />
              {state.errors.model && (
                <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {state.errors.model}
                </p>
              )}
            </div>
          </div>

          {/* Manufacturer & Department */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold mb-1">Manufacturer </label>
              <input
                type="text"
                value={state.manufacturer}
                onChange={(e) => dispatch({ type: "SET_FIELD", field: "manufacturer", value: e.target.value })}
                className={inputClass("manufacturer")}
                disabled={state.isSubmitting}
                placeholder="e.g., Fluke"
              />
              {state.errors.manufacturer && (
                <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {state.errors.manufacturer}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">Department </label>
              <Select
                options={departmentOptions}
                components={animatedComponents}
                placeholder="Select department"
                value={departmentOptions.find((opt) => opt.value === state.department)}
                onChange={(option) => {
                  dispatch({ type: "SET_FIELD", field: "department", value: option?.value || "" })
                  dispatch({ type: "SET_FIELD", field: "technician", value: "" })
                }}
                styles={selectStyles}
                isDisabled={state.isSubmitting}
              />
              {state.errors.department && (
                <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {state.errors.department}
                </p>
              )}
            </div>
          </div>

          {/* Technician & Frequency */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-bold mb-1">Responsible Technician </label>
              <Select
                options={technicianOptions.filter((opt) => !state.department || opt.department === state.department)}
                components={animatedComponents}
                placeholder="Select technician"
                value={technicianOptions.find((opt) => opt.value === state.technician)}
                onChange={(option) => dispatch({ type: "SET_FIELD", field: "technician", value: option?.value || "" })}
                styles={selectStyles}
                isDisabled={state.isSubmitting}
              />
              {state.errors.technician && (
                <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                  <AlertCircle className="h-3 w-3" />
                  {state.errors.technician}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold mb-1">Calibration Frequency </label>
              <Select
                options={frequencyOptions}
                components={animatedComponents}
                placeholder="Select frequency"
                value={frequencyOptions.find((opt) => opt.value === state.frequency)}
                onChange={(option) => dispatch({ type: "SET_FIELD", field: "frequency", value: option?.value || "12" })}
                styles={selectStyles}
                isDisabled={state.isSubmitting}
              />
            </div>
          </div>

          {/* Calibration Date */}
          <div>
            <label className="block text-sm font-bold mb-1">Calibration Date </label>
            <input
              type="date"
              value={state.calibrationDate}
              onChange={(e) => dispatch({ type: "SET_FIELD", field: "calibrationDate", value: e.target.value })}
              className={inputClass("calibrationDate")}
              disabled={state.isSubmitting}
            />
            {state.errors.calibrationDate && (
              <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
                <AlertCircle className="h-3 w-3" />
                {state.errors.calibrationDate}
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-bold mb-1">Notes</label>
            <textarea
              value={state.notes}
              onChange={(e) => dispatch({ type: "SET_FIELD", field: "notes", value: e.target.value })}
              className="w-full border border-gray-300 rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-red-500 transition-colors"
              rows="3"
              placeholder="Additional comments or observations..."
              disabled={state.isSubmitting}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 transition-colors"
              disabled={state.isSubmitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={state.isSubmitting}
              className="px-4 py-2 bg-black text-white rounded transition-all hover:bg-gradient-to-tr from-yellow-500 via-red-500 to-pink-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {state.isSubmitting ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Adding...</span>
                </div>
              ) : (
                "Add Instrument"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddInstrumentForm
// </merged_code>
