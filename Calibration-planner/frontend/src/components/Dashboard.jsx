"use client"

import { useState, useEffect } from "react"
import { Settings, CircleCheckBig, ClockIcon as ClockAlert, TriangleAlert } from "lucide-react"
import { Pie, Bar, Line } from "react-chartjs-2"
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Filler,
} from "chart.js"
import axios from "axios"

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, LineElement, PointElement, Filler)

const Dashboard = () => {
  const [instruments, setInstruments] = useState([])
  const [technicians, setTechnicians] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      const token = localStorage.getItem("token")

      if (!token) {
        setError("Authentication token not found. Please log in.")
        return
      }

      // Fetch instruments and technicians data
      const [instrumentsResponse, techniciansResponse] = await Promise.all([
        axios.get("http://localhost:8000/api/instruments/", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get("http://localhost:8000/api/technicians/", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ])

      // Deduplicate by serial_number and use backend status
      const uniqueInstruments = [];
      const seenSerials = new Set();
      for (const inst of instrumentsResponse.data) {
        if (!seenSerials.has(inst.serial_number)) {
          uniqueInstruments.push(inst);
          seenSerials.add(inst.serial_number);
        }
      }
      setInstruments(uniqueInstruments)
      setTechnicians(techniciansResponse.data)
    } catch (err) {
      console.error("Error fetching data:", err)
      setError("Failed to fetch data. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Calculate metrics from real data
  const getMetrics = () => {
    const totalInstruments = instruments.length

    const okCount = instruments.filter((i) => i.status === "OK").length
    const dueSoonCount = instruments.filter((i) => i.status === "Due Soon").length
    const overdueCount = instruments.filter((i) => i.status === "Overdue").length

    const complianceRate = totalInstruments > 0 ? Math.round((okCount / totalInstruments) * 100) : 0

    console.log("Calculated Metrics:", {
      totalInstruments,
      okCount,
      dueSoonCount,
      overdueCount,
      complianceRate,
    })

    return {
      totalInstruments,
      complianceRate,
      dueSoonCount,
      overdueCount,
      okCount,
    }
  }

  // Get department distribution
  const getDepartmentData = () => {
    const deptCounts = {}
    instruments.forEach((instrument) => {
      const dept = instrument.department || "Unknown"
      deptCounts[dept] = (deptCounts[dept] || 0) + 1
    })
    return deptCounts
  }

  // Calculate technician performance
  const getTechnicianPerformance = () => {
    const techPerformance = {}

    technicians.forEach((tech) => {
      const techInstruments = instruments.filter((inst) => inst.technician === tech.name)
      const totalInstruments = techInstruments.length
      const onTimeInstruments = techInstruments.filter((inst) => inst.status === "OK").length
      const overdueInstruments = techInstruments.filter((inst) => inst.status === "Overdue").length

      const efficiency = totalInstruments > 0 ? Math.round((onTimeInstruments / totalInstruments) * 100) : 0

      // Calculate average days early/late
      let avgDays = 0
      if (techInstruments.length > 0) {
        const today = new Date()
        const daysDiffs = techInstruments.map((inst) => {
          if (inst.next_due_date) {
            const dueDate = new Date(inst.next_due_date)
            return Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24))
          }
          return 0
        })
        avgDays =
          daysDiffs.length > 0 ? Math.round(daysDiffs.reduce((sum, days) => sum + days, 0) / daysDiffs.length) : 0
      }

      techPerformance[tech.name] = {
        ...tech,
        totalInstruments,
        onTimeInstruments,
        overdueInstruments,
        efficiency,
        avgDays,
      }
    })

    return techPerformance
  }

  if (loading) {
    return (
      <div className="bg-gray-50 min-h-screen p-4 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-gray-50 min-h-screen p-4 flex items-center justify-center">
        <div className="text-center bg-white p-8 rounded-lg shadow-lg">
          <div className="text-red-500 mb-4">
            <TriangleAlert className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">Error Loading Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={fetchData}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  const metrics = getMetrics()
  const departmentData = getDepartmentData()
  const technicianPerformance = getTechnicianPerformance()

  // Pie chart data from real metrics - Fixed division by zero
  const pieData = {
    labels: [
      `OK (${metrics.totalInstruments > 0 ? Math.round((metrics.okCount / metrics.totalInstruments) * 100) : 0}%)`,
      `Due Soon (${metrics.totalInstruments > 0 ? Math.round((metrics.dueSoonCount / metrics.totalInstruments) * 100) : 0}%)`,
      `Overdue (${metrics.totalInstruments > 0 ? Math.round((metrics.overdueCount / metrics.totalInstruments) * 100) : 0}%)`,
    ],
    datasets: [
      {
        data: [metrics.okCount, metrics.dueSoonCount, metrics.overdueCount],
        backgroundColor: ["#10b981", "#f59e0b", "#ef4444"],
        borderColor: ["rgba(16, 185, 129, 1)", "rgba(245, 158, 11, 1)", "rgba(239, 68, 68, 1)"],
        borderWidth: 2,
        hoverBackgroundColor: ["rgba(16, 185, 129, 0.9)", "rgba(245, 158, 11, 0.9)", "rgba(239, 68, 68, 0.9)"],
        hoverBorderWidth: 3,
      },
    ],
  }

  // Bar chart data from real department distribution
  const barData = {
    labels: Object.keys(departmentData),
    datasets: [
      {
        label: "Instruments",
        data: Object.values(departmentData),
        backgroundColor: ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4"],
        borderColor: ["#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#06b6d4"],
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false,
      },
    ],
  }

  // Worker efficiency line chart data from real performance
  const techNames = Object.keys(technicianPerformance)
  const techEfficiencies = techNames.map((name) => technicianPerformance[name].efficiency)

  const workerEfficiencyChartData = {
    labels: techNames,
    datasets: [
      {
        label: "Efficiency %",
        data: techEfficiencies,
        borderColor: "#3b82f6",
        backgroundColor: "rgba(59, 130, 246, 0.1)",
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: techEfficiencies.map((eff) =>
          eff >= 90 ? "#10b981" : eff >= 70 ? "#f59e0b" : "#ef4444",
        ),
        pointBorderColor: "#ffffff",
        pointBorderWidth: 2,
        pointRadius: 6,
        pointHoverRadius: 8,
        pointHoverBackgroundColor: techEfficiencies.map((eff) =>
          eff >= 90 ? "#059669" : eff >= 70 ? "#d97706" : "#dc2626",
        ),
        pointHoverBorderColor: "#ffffff",
        pointHoverBorderWidth: 3,
      },
      {
        label: "Target (90%)",
        data: new Array(techNames.length).fill(90),
        borderColor: "#10b981",
        backgroundColor: "transparent",
        borderWidth: 2,
        borderDash: [5, 5],
        fill: false,
        pointRadius: 0,
        pointHoverRadius: 0,
      },
      {
        label: "Minimum (70%)",
        data: new Array(techNames.length).fill(70),
        borderColor: "#f59e0b",
        backgroundColor: "transparent",
        borderWidth: 2,
        borderDash: [3, 3],
        fill: false,
        pointRadius: 0,
        pointHoverRadius: 0,
      },
    ],
  }

  const workerEfficiencyOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: true,
        position: "top",
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            weight: "500",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "white",
        bodyColor: "white",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          font: {
            size: 11,
          },
          callback: (value) => value + "%",
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
    },
    animation: {
      duration: 1500,
      easing: "easeOutQuart",
    },
    interaction: {
      intersect: false,
      mode: "index",
    },
  }

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            weight: "500",
          },
        },
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "white",
        bodyColor: "white",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
      },
    },
    animation: {
      animateRotate: true,
      animateScale: true,
      duration: 1000,
    },
  }

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        titleColor: "white",
        bodyColor: "white",
        borderColor: "rgba(255, 255, 255, 0.1)",
        borderWidth: 1,
        cornerRadius: 8,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: "rgba(0, 0, 0, 0.1)",
        },
        ticks: {
          font: {
            size: 11,
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 11,
          },
          maxRotation: 45,
        },
      },
    },
    animation: {
      duration: 1000,
      easing: "easeOutQuart",
    },
  }

  // Calculate performance summary - Fixed potential division by zero
  const techPerformanceValues = Object.values(technicianPerformance)
  const highPerformers = techPerformanceValues.filter((tech) => tech.efficiency >= 90).length
  const averagePerformers = techPerformanceValues.filter((tech) => tech.efficiency >= 70 && tech.efficiency < 90).length
  const needsImprovement = techPerformanceValues.filter((tech) => tech.efficiency < 70).length
  const totalOverdue = techPerformanceValues.reduce((sum, tech) => sum + tech.overdueInstruments, 0)
  const avgEfficiency =
    technicians.length > 0
      ? Math.round(techPerformanceValues.reduce((sum, tech) => sum + tech.efficiency, 0) / technicians.length)
      : 0
  const avgCalibrationCycle =
    instruments.length > 0
      ? Math.round(
          (instruments.reduce((sum, inst) => sum + Number.parseInt(inst.frequency || 0), 0) / instruments.length) * 10,
        ) / 10
      : 0

  return (
    <div className="bg-gray-50 min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Instruments Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Total Instruments</h3>
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
                <Settings className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            <p className="text-4xl font-bold mb-3 text-blue-500">{metrics.totalInstruments}</p>
            <p className="text-sm text-gray-500">Across {Object.keys(departmentData).length} departments</p>
          </div>

          {/* Compliance Rate Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Compliance Rate</h3>
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center">
                <CircleCheckBig className="h-5 w-5 text-green-600" />
              </div>
            </div>
            <p className="text-4xl font-bold mb-3 text-green-500">{metrics.complianceRate}%</p>
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden mb-2">
              <div className="bg-green-500 h-full rounded-full" style={{ width: `${metrics.complianceRate}%` }} />
            </div>
            <p className="text-sm text-gray-500">
              {metrics.okCount} of {metrics.totalInstruments} instruments compliant
            </p>
          </div>

          {/* Due Soon Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Due Soon</h3>
              <div className="w-10 h-10 bg-yellow-50 rounded-xl flex items-center justify-center">
                <ClockAlert className="h-5 w-5 text-yellow-600" />
              </div>
            </div>
            <p className="text-4xl font-bold mb-3 text-yellow-500">{metrics.dueSoonCount}</p>
            <p className="text-sm text-gray-500">Require attention within 30 days</p>
          </div>

          {/* Overdue Card */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Overdue</h3>
              <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
                <TriangleAlert className="h-5 w-5 text-red-600" />
              </div>
            </div>
            <p className="text-4xl font-bold mb-3 text-red-500">{metrics.overdueCount}</p>
            <p className="text-sm text-gray-500">Immediate action required</p>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Calibration Status Distribution Pie Chart */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Calibration Status Distribution</h2>
              <p className="text-gray-600 text-sm bg-gray-50 rounded px-2 py-1 inline-block">
                Current status of all instruments
              </p>
            </div>
            <div className="h-80">
              <Pie data={pieData} options={pieOptions} />
            </div>
          </div>

          {/* Instruments by Department Bar Chart */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Instruments by Department</h2>
              <p className="text-gray-600 text-sm bg-gray-50 rounded px-2 py-1 inline-block">
                Distribution across departments
              </p>
            </div>
            <div className="h-80">
              <Bar data={barData} options={barOptions} />
            </div>
          </div>
        </div>

        {/* Worker Efficiency & Performance Analysis */}
        <div className="mt-8 space-y-6">
          {/* Worker Efficiency Chart */}
          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Technician Efficiency Trends</h2>
              <p className="text-gray-600 text-sm bg-gray-50 rounded px-2 py-1 inline-block">
                Performance comparison with target benchmarks
              </p>
            </div>
            <div className="h-80">
              <Line data={workerEfficiencyChartData} options={workerEfficiencyOptions} />
            </div>
          </div>

          {/* Detailed Worker Performance */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Technician Performance Details</h2>

            {/* Performance Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {/* High Performers Card */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center hover:bg-green-100 transition-colors">
                <div className="text-2xl font-bold text-green-600 mb-1">{highPerformers}</div>
                <div className="text-sm text-green-700 font-medium">High Performers</div>
                <div className="text-xs text-green-600 mt-1">≥90% efficiency</div>
              </div>

              {/* Average Performers Card */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center hover:bg-yellow-100 transition-colors">
                <div className="text-2xl font-bold text-yellow-600 mb-1">{averagePerformers}</div>
                <div className="text-sm text-yellow-700 font-medium">Average Performers</div>
                <div className="text-xs text-yellow-600 mt-1">70-89% efficiency</div>
              </div>

              {/* Needs Improvement Card */}
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center hover:bg-red-100 transition-colors">
                <div className="text-2xl font-bold text-red-600 mb-1">{needsImprovement}</div>
                <div className="text-sm text-red-700 font-medium">Needs Improvement</div>
                <div className="text-xs text-red-600 mt-1">{"<"}70% efficiency</div>
              </div>

              {/* Total Overdue Card */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center hover:bg-blue-100 transition-colors">
                <div className="text-2xl font-bold text-blue-600 mb-1">{totalOverdue}</div>
                <div className="text-sm text-blue-700 font-medium">Total Overdue</div>
                <div className="text-xs text-blue-600 mt-1">Across all technicians</div>
              </div>
            </div>

            {/* Individual Worker Details */}
            <div className="space-y-4">
              <h3 className="text-md font-semibold text-gray-800 mb-3">Individual Performance</h3>

              {Object.values(technicianPerformance).map((tech) => (
                <div
                  key={tech.name}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                        <h4 className="font-semibold text-gray-900">{tech.name}</h4>
                        <span className="text-sm text-gray-500">({tech.department})</span>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            tech.efficiency >= 90
                              ? "bg-green-100 text-green-700"
                              : tech.efficiency >= 70
                                ? "bg-yellow-100 text-yellow-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {tech.efficiency}% Efficiency
                        </span>
                      </div>
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Total Instruments:</span>
                          <span className="ml-1 font-medium">{tech.totalInstruments}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">On Time:</span>
                          <span className="ml-1 font-medium text-green-600">{tech.onTimeInstruments}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Overdue:</span>
                          <span className="ml-1 font-medium text-red-600">{tech.overdueInstruments}</span>
                        </div>
                        <div>
                          <span className="text-gray-500">Avg Days Early:</span>
                          <span className={`ml-1 font-medium ${tech.avgDays >= 0 ? "text-green-600" : "text-red-600"}`}>
                            {tech.avgDays >= 0 ? "+" : ""}
                            {tech.avgDays}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="w-full lg:w-32">
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            tech.efficiency >= 90
                              ? "bg-green-500"
                              : tech.efficiency >= 70
                                ? "bg-yellow-500"
                                : "bg-red-500"
                          }`}
                          style={{ width: `${tech.efficiency}%` }}
                        />
                      </div>
                      <div className="text-xs text-gray-500 mt-1 text-center">{tech.efficiency}%</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Overall Performance Summary */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Overall Performance Summary</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Overall Compliance */}
              <div className="text-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="text-2xl font-bold text-green-600 mb-1">{metrics.complianceRate}%</div>
                <div className="text-sm text-gray-600">Overall Compliance</div>
              </div>

              {/* Active Technicians */}
              <div className="text-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="text-2xl font-bold text-blue-600 mb-1">{technicians.length}</div>
                <div className="text-sm text-gray-600">Active Technicians</div>
              </div>

              {/* Avg Technician Efficiency */}
              <div className="text-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="text-2xl font-bold text-yellow-600 mb-1">{avgEfficiency}%</div>
                <div className="text-sm text-gray-600">Avg. Technician Efficiency</div>
              </div>

              {/* Avg Calibration Cycle */}
              <div className="text-center p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="text-2xl font-bold text-gray-600 mb-1">{avgCalibrationCycle}</div>
                <div className="text-sm text-gray-600">Avg. Calibration Cycle (months)</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
