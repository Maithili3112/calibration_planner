"use client"

import { useState, useEffect } from "react"
import { Bell, Calendar, Settings, Home, Menu, X, ChevronDown, LogOut } from "lucide-react"
import { NavLink, Link } from "react-router-dom"
import "./nav.css"
import axios from "axios"

const NavBar = () => {
  const [user, setUser] = useState(null)
  const [isOpen, setIsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [notificationCount, setNotificationCount] = useState(0)

  const toggleMenu = () => setIsOpen(!isOpen)
  const toggleProfile = () => setProfileOpen(!profileOpen)

  const getInitials = (name) => {
    if (!name) return "U"
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user")
      if (storedUser && storedUser !== "undefined") {
        const parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
      }
    } catch (error) {
      console.error("Error parsing user data:", error)
      // Clear invalid data from localStorage
      localStorage.removeItem("user")
      localStorage.removeItem("token")
    }
  }, [])

  // Fetch notification count
  useEffect(() => {
    const fetchNotificationCount = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) return
        const response = await axios.get("http://localhost:8000/api/instruments/", {
          headers: { Authorization: `Bearer ${token}` },
        })
        // Deduplicate by serial_number
        const uniqueInstruments = [];
        const seenSerials = new Set();
        for (const inst of response.data) {
          if (!seenSerials.has(inst.serial_number)) {
            uniqueInstruments.push(inst);
            seenSerials.add(inst.serial_number);
          }
        }
        // Only count Due Soon or Overdue
        const count = uniqueInstruments.filter(inst => inst.status === "Due Soon" || inst.status === "Overdue").length
        setNotificationCount(count)
      } catch (err) {
        setNotificationCount(0)
      }
    }
    fetchNotificationCount()
    // Optionally, poll every 60 seconds for updates
    const interval = setInterval(fetchNotificationCount, 60000)
    return () => clearInterval(interval)
  }, [])

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-3 md:py-4">
        <div className="flex justify-between items-center">
          {/* Logo/Brand */}
          <div className="motion-preset-slide-right motion-duration-2000 flex items-center space-x-2 md:space-x-3">
            <div className="relative">
              <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-yellow-400 via-red-500 to-pink-600 rounded-lg md:rounded-xl flex items-center justify-center shadow-lg">
                <Settings className="w-4 h-4 md:w-5 md:h-5 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 md:w-4 md:h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-lg md:text-2xl font-bold bg-gradient-to-r from-gray-900 via-gray-700 to-gray-900 bg-clip-text text-transparent">
                <span className=" hidden sm:inline">Calibration Planner</span>
                <span className="sm:hidden">Calibration</span>
              </h1>
              <p className="hidden md:block text-xs text-gray-500 font-medium">Equipment Management System</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden gap-1 md:flex items-center space-x-1">
            <NavLink
              to="/"
              className={({ isActive }) =>
                [
                  "group relative px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 ease-out",
                  isActive
                    ? "bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25 scale-105"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 hover:scale-105",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <div className="flex items-center space-x-2">
                  <Home
                    className={`w-4 h-4 transition-transform duration-300 ${isActive ? "rotate-12" : "group-hover:rotate-12"}`}
                  />
                  <span>Dashboard</span>
                </div>
              )}
            </NavLink>

            <NavLink
              to="/instruments"
              className={({ isActive }) =>
                [
                  "group relative px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 ease-out",
                  isActive
                    ? "bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25 scale-105"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 hover:scale-105",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <div className="flex items-center space-x-2">
                  <Settings
                    className={`w-4 h-4 transition-transform duration-300 ${isActive ? "rotate-90" : "group-hover:rotate-90"}`}
                  />
                  <span>Instruments</span>
                </div>
              )}
            </NavLink>

            <NavLink
              to="/calendar"
              className={({ isActive }) =>
                [
                  "group relative px-4 py-2.5 rounded-xl font-semibold text-sm transition-all duration-300 ease-out",
                  isActive
                    ? "bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25 scale-105"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100/80 hover:scale-105",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <div className="flex items-center space-x-2">
                  <Calendar
                    className={`w-4 h-4 transition-transform duration-300 ${isActive ? "scale-110" : "group-hover:scale-110"}`}
                  />
                  <span>Calendar</span>
                </div>
              )}
            </NavLink>

            <NavLink
              to="/notify"
              className="group relative p-3 rounded-xl transition-all duration-300 ease-out hover:bg-gray-100/80 hover:scale-110"
            >
              {({ isActive }) => (
                <>
                  <Bell
                    className={[
                      "w-5 h-5 transition-all duration-300",
                      isActive
                        ? "text-red-500 animate-bounce"
                        : "text-gray-600 group-hover:text-red-500 group-hover:rotate-12",
                    ].join(" ")}
                  />
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-xs font-bold text-white">{notificationCount}</span>
                  </div>
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full animate-ping opacity-20"></div>
                </>
              )}
            </NavLink>

            {/* Desktop User Profile */}
            <div className="ml-4 pl-4 border-l border-gray-200 relative">
              <button
                onClick={toggleProfile}
                className="flex items-center space-x-3 p-2 rounded-xl hover:bg-gray-100/80 transition-all duration-200"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                  <span className="text-xs font-bold text-white">{user ? getInitials(user.name) : "U"}</span>
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-sm font-semibold text-gray-900">{user?.name || "Guest User"}</p>
                  <p className="text-xs text-gray-500">
                    {user?.role ? user.role.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()) : "User"}
                  </p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${profileOpen ? "rotate-180" : ""}`}
                />
              </button>

              {/* Desktop Profile Dropdown */}
              {profileOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-lg border border-gray-200/50 backdrop-blur-lg overflow-hidden">
                  <div className="p-4 bg-gradient-to-r from-yellow-500/10 via-red-500/10 to-pink-500/10">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                        <span className="text-sm font-bold text-white">{user ? getInitials(user.name) : "U"}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{user?.name || "Guest User"}</p>
                        <p className="text-sm text-gray-600">
                          {user?.role ? user.role.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()) : "User"}
                        </p>
                        <p className="text-xs text-gray-500">{user?.email || "No email"}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-2">
                    <button
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-sm text-gray-700"
                      onClick={() => setProfileOpen(false)}
                    >
                      Profile Settings
                    </button>
                    <hr className="my-2 border-gray-200" />
                    <Link
                      to="/login"
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm text-red-600 flex items-center gap-2"
                      onClick={() => {
                        localStorage.removeItem("token")
                        localStorage.removeItem("user")
                        setUser(null)
                        setProfileOpen(false)
                      }}
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Menu Button & Notification */}
          <div className="flex md:hidden items-center space-x-2">
            {/* Mobile Notification Bell */}
            <NavLink
              to="/notify"
              className="relative p-2 rounded-lg transition-all duration-300 ease-out hover:bg-gray-100/80"
            >
              {({ isActive }) => (
                <>
                  <Bell
                    className={[
                      "w-5 h-5 transition-all duration-300",
                      isActive ? "text-red-500" : "text-gray-600",
                    ].join(" ")}
                  />
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-xs font-bold text-white">{notificationCount}</span>
                  </div>
                </>
              )}
            </NavLink>

            {/* Mobile Menu Toggle */}
            <button onClick={toggleMenu} className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Overlay */}
        {isOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white/95 backdrop-blur-lg border-b border-gray-200/50 shadow-lg">
            <div className="px-4 py-4 space-y-2">
              {/* Mobile Navigation Links */}
              <NavLink
                to="/"
                onClick={toggleMenu}
                className={({ isActive }) =>
                  [
                    "flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100",
                  ].join(" ")
                }
              >
                <Home className="w-5 h-5" />
                <span>Dashboard</span>
              </NavLink>

              <NavLink
                to="/instruments"
                onClick={toggleMenu}
                className={({ isActive }) =>
                  [
                    "flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100",
                  ].join(" ")
                }
              >
                <Settings className="w-5 h-5" />
                <span>Instruments</span>
              </NavLink>

              <NavLink
                to="/calendar"
                onClick={toggleMenu}
                className={({ isActive }) =>
                  [
                    "flex items-center space-x-3 px-4 py-3 rounded-xl font-medium transition-all duration-200",
                    isActive
                      ? "bg-gradient-to-r from-yellow-500 via-red-500 to-pink-500 text-white shadow-lg"
                      : "text-gray-700 hover:bg-gray-100",
                  ].join(" ")
                }
              >
                <Calendar className="w-5 h-5" />
                <span>Calendar</span>
              </NavLink>

              {/* Mobile Profile Section */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="px-4 py-3 bg-gradient-to-r from-yellow-500/10 via-red-500/10 to-pink-500/10 rounded-xl">
                  <div className="flex items-center space-x-3 mb-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-md">
                      <span className="text-sm font-bold text-white">{user ? getInitials(user.name) : "U"}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{user?.name || "Guest User"}</p>
                      <p className="text-sm text-gray-600">
                        {user?.role ? user.role.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase()) : "User"}
                      </p>
                      <p className="text-xs text-gray-500">{user?.email || "No email"}</p>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <button
                      onClick={toggleMenu}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/50 transition-colors text-sm text-gray-700"
                    >
                      Profile Settings
                    </button>
                    <Link
                      to="/login"
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm text-red-600 flex items-center gap-2"
                      onClick={() => {
                        localStorage.removeItem("token")
                        localStorage.removeItem("user")
                        setUser(null)
                        toggleMenu()
                      }}
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Background Gradient Effect */}
      <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/5 via-red-500/5 to-pink-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
    </nav>
  )
}

export default NavBar
