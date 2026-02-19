"use client"

import { useReducer, useState } from "react"
import Select from "react-select"
import makeAnimated from "react-select/animated"
import { Eye, EyeOff, Mail, Lock, User, Building, ArrowRight, Settings, Shield, AlertCircle } from "lucide-react"
import { Link ,useNavigate} from "react-router-dom"
const animatedComponents = makeAnimated()

const empty = {
  name: "",
  email: "",
  company: "",
  department: "",
  role: "",
  password: "",
  confirmPassword: "",
  errors: {},
}

const departmentOptions = [
  { value: "quality_control", label: "Quality Control" },
  { value: "electronics_lab", label: "Electronics Lab" },
  { value: "production_floor", label: "Production Floor" },
  { value: "calibration_lab", label: "Calibration Lab" },
  { value: "machine_shop", label: "Machine Shop" },
  { value: "rnd_department", label: "R&D Department" },
  { value: "maintenance", label: "Maintenance" },
  { value: "other", label: "Other" },
]

const roleOptions = [
  { value: "quality_manager", label: "Quality Manager" },
  { value: "calibration_technician", label: "Calibration Technician" },
  { value: "other", label: "Other" },
]

const reducer = (state, action) => {
  switch (action.type) {
    case "SET_FIELD":
      // Clear error for this field when user starts typing
      const newErrors = { ...state.errors }
      delete newErrors[action.field]
      return {
        ...state,
        [action.field]: action.value,
        errors: newErrors,
      }
    case "SET_ERRORS":
      return { ...state, errors: action.errors }
    case "CLEAR_ERRORS":
      return { ...state, errors: {} }
    default:
      return state
  }
}

const Signupuser = () => {
  const navigate=useNavigate()
  const [state, dispatch] = useReducer(reducer, empty)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const validateForm = () => {
    const newErrors = {}

    // Name validation
    if (!state.name.trim()) {
      newErrors.name = "Name is required"
    } else if (state.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters"
    }

    // Email validation
    if (!state.email.trim()) {
      newErrors.email = "Email is required"
    } else if (!/\S+@\S+\.\S+/.test(state.email)) {
      newErrors.email = "Please enter a valid email address"
    }

    // Company validation
    if (!state.company.trim()) {
      newErrors.company = "Company name is required"
    }

    // Department validation
    if (!state.department) {
      newErrors.department = "Please select a department"
    }

    // Role validation
    if (!state.role) {
      newErrors.role = "Please select a job role"
    }

    // Password validation
    if (!state.password) {
      newErrors.password = "Password is required"
    } else if (state.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters"
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(state.password)) {
      newErrors.password = "Password must contain uppercase, lowercase, and number"
    }

    // Confirm password validation
    if (!state.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password"
    } else if (state.password !== state.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
    }

    dispatch({ type: "SET_ERRORS", errors: newErrors })
    return Object.keys(newErrors).length === 0
  }

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (validateForm()) {
    setIsSubmitting(true);
    try {
      const response = await fetch("http://localhost:8000/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: state.name,
          email: state.email,
          company: state.company,
          department: state.department,
          role: state.role,
          password: state.password,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Signup failed");
      }

      const data = await response.json();
      console.log("Signup success:", data);

      // Optional: Reset form or redirect to login
      dispatch({ type: "CLEAR_ERRORS" });
      navigate("/login");
      // navigate('/login'); // If you're using React Router

    } catch (error) {
      dispatch({
        type: "SET_ERRORS",
        errors: { submit: error.message },
      });
    } finally {
      setIsSubmitting(false);
    }
  }
};


  // Helper function to get input class names based on error state
  const getInputClassName = (fieldName) => {
    const baseClasses = "w-full pl-10 pr-4 py-3 rounded-lg focus:outline-none transition-colors"
    const errorClasses = "border-red-500 focus:ring-2 focus:ring-red-500 focus:border-red-500"
    const normalClasses = "border-gray-300 focus:ring-2 focus:ring-red-500 focus:border-red-500"

    return `${baseClasses} border ${state.errors[fieldName] ? errorClasses : normalClasses}`
  }

  // Helper function to get select styles based on error state
  const getSelectStyles = (fieldName) => ({
    control: (provided, selectState) => ({
      ...provided,
      minHeight: "48px",
      border: `1px solid ${state.errors[fieldName] ? "#ef4444" : "#d1d5db"}`,
      borderRadius: "0.5rem",
      boxShadow: "none",
      "&:hover": {
        borderColor: state.errors[fieldName] ? "#ef4444" : "#d1d5db",
      },
      "&:focus-within": {
        borderColor: "#ef4444",
        boxShadow: "0 0 0 2px rgba(239, 68, 68, 0.2)",
      },
    }),
    placeholder: (provided) => ({
      ...provided,
      color: "#9ca3af",
    }),
    option: (provided, optionState) => ({
      ...provided,
      backgroundColor: optionState.isSelected
        ? "linear-gradient(to right, #f59e0b, #ef4444, #ec4899)"
        : optionState.isFocused
          ? "#f3f4f6"
          : "white",
      color: optionState.isSelected ? "white" : "#374151",
      "&:hover": {
        backgroundColor: optionState.isSelected ? "linear-gradient(to right, #f59e0b, #ef4444, #ec4899)" : "#f3f4f6",
      },
    }),
    menu: (provided) => ({
      ...provided,
      borderRadius: "0.5rem",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    }),
  })

  // Error display component
  const ErrorMessage = ({ error }) => {
    if (!error) return null

    return (
      <p className="text-sm text-red-600 flex items-center gap-1 mt-1">
        <AlertCircle className="h-3 w-3 flex-shrink-0" />
        {error}
      </p>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-red-50 to-pink-50 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
                           linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)`,
          backgroundSize: "20px 20px",
        }}
      ></div>

      <div className="motion-preset-expand motion-duration-1000 w-full max-w-md relative">
        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-yellow-400 via-red-500 to-pink-600 rounded-2xl shadow-lg mb-4">
            <Settings className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 bg-clip-text text-transparent">
            Join Our Platform
          </h1>
          <p className="text-gray-600 mt-2">Create your Calibration Planner account</p>
        </div>

        {/* Sign Up Card */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border-0 overflow-hidden">
          {/* Card Header */}
          <div className="px-6 py-6 pb-4">
            <h2 className="text-2xl font-semibold text-center text-gray-900">User Signup</h2>
            <p className="text-center text-gray-600 mt-1">Enter your details to create an account</p>
          </div>

          {/* Card Content */}
          <div className="px-6 pb-6">
            {/* General submission error */}
            {state.errors.submit && (
              <div className="mb-4 p-4 rounded-lg border border-red-200 bg-red-50 text-red-800 flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm">{state.errors.submit}</span>
              </div>
            )}

            <form className="space-y-5" onSubmit={handleSubmit}>
              {/* Name Field */}
              <div className="space-y-2">
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Name 
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={state.name}
                    onChange={(e) => dispatch({ type: "SET_FIELD", field: "name", value: e.target.value })}
                    className={getInputClassName("name")}
                    disabled={isSubmitting}
                  />
                </div>
                <ErrorMessage error={state.errors.name} />
              </div>

              {/* Email Field */}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address 
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="email"
                    type="email"
                    placeholder="john.doe@company.com"
                    value={state.email}
                    onChange={(e) => dispatch({ type: "SET_FIELD", field: "email", value: e.target.value })}
                    className={getInputClassName("email")}
                    disabled={isSubmitting}
                  />
                </div>
                <ErrorMessage error={state.errors.email} />
              </div>

              {/* Company Field */}
              <div className="space-y-2">
                <label htmlFor="company" className="block text-sm font-medium text-gray-700">
                  Company Name 
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="company"
                    type="text"
                    placeholder="Acme Corporation"
                    value={state.company}
                    onChange={(e) => dispatch({ type: "SET_FIELD", field: "company", value: e.target.value })}
                    className={getInputClassName("company")}
                    disabled={isSubmitting}
                  />
                </div>
                <ErrorMessage error={state.errors.company} />
              </div>

              {/* Department Field */}
              <div className="space-y-2">
                <label htmlFor="department" className="block text-sm font-medium text-gray-700">
                  Department 
                </label>
                <Select
                  options={departmentOptions}
                  components={animatedComponents}
                  placeholder="Select your department"
                  menuPlacement="auto"
                  value={departmentOptions.find((opt) => opt.value === state.department)}
                  onChange={(option) =>
                    dispatch({ type: "SET_FIELD", field: "department", value: option?.value || "" })
                  }
                  styles={getSelectStyles("department")}
                  className="react-select-container"
                  classNamePrefix="react-select"
                  isDisabled={isSubmitting}
                />
                <ErrorMessage error={state.errors.department} />
              </div>

              {/* Role Field */}
              <div className="space-y-2">
                <label htmlFor="role" className="block text-sm font-medium text-gray-700">
                  Job Role 
                </label>
                <Select
                  options={roleOptions}
                  components={animatedComponents}
                  placeholder="Select your role"
                  menuPlacement="auto"
                  value={roleOptions.find((opt) => opt.value === state.role)}
                  onChange={(option) => dispatch({ type: "SET_FIELD", field: "role", value: option?.value || "" })}
                  styles={getSelectStyles("role")}
                  className="react-select-container"
                  classNamePrefix="react-select"
                  isDisabled={isSubmitting}
                />
                <ErrorMessage error={state.errors.role} />
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password 
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a strong password"
                    value={state.password}
                    onChange={(e) => dispatch({ type: "SET_FIELD", field: "password", value: e.target.value })}
                    className={`${getInputClassName("password")} pr-10`}
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={isSubmitting}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <ErrorMessage error={state.errors.password} />
              </div>

              {/* Confirm Password Field */}
              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                  Confirm Password 
                </label>
                <div className="relative">
                  <Shield className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={state.confirmPassword}
                    onChange={(e) => dispatch({ type: "SET_FIELD", field: "confirmPassword", value: e.target.value })}
                    className={`${getInputClassName("confirmPassword")} pr-10`}
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={isSubmitting}
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <ErrorMessage error={state.errors.confirmPassword} />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 hover:from-yellow-600 hover:via-red-600 hover:to-pink-600 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isSubmitting ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2">
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Sign In Link */}
        <div className="text-center mt-6">
          <p className="text-gray-600">
            Already have an account?{" "}
            <Link to='/login' className="text-red-600 hover:text-red-700 font-semibold transition-colors">
              Sign in here
            </Link>
          </p>
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-xs text-gray-500">
          <p>© 2024 Calibration Planner. All rights reserved.</p>
          <p className="mt-1">Secure • Reliable • ISO 9001 Compliant</p>
        </div>
      </div>
    </div>
  )
}

export default Signupuser
