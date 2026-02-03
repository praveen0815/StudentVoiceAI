"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  Wrench,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Bell,
  User,
  LogOut,
  Search,
  Calendar,
  MapPin,
  MessageSquare,
} from "lucide-react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useAppStore } from "@/lib/store"
import { useRouter } from "next/navigation"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PhotoGallery } from "@/components/ui/photo-gallery"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

// Remove the import and add these functions directly in the component

export default function TechnicianDashboard() {
  // Utility functions
  const getStudentName = (studentId: string) => {
    const students = useAppStore.getState().students
    const student = students.find((s) => s.id === studentId)
    return student ? `${student.firstName} ${student.lastName}` : "Unknown Student"
  }

  const getStudentId = (studentId: string) => {
    const students = useAppStore.getState().students
    const student = students.find((s) => s.id === studentId)
    return student ? student.studentId : "Unknown"
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "assigned":
        return "bg-blue-100 text-blue-800"
      case "in-progress":
        return "bg-blue-100 text-blue-800"
      case "resolved":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800"
      case "medium":
        return "bg-orange-100 text-orange-800"
      case "low":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }
  const router = useRouter()
  const { currentUser, userType, complaints, students, updateComplaint, updateTechnician, logout, notifications, markNotificationRead } = useAppStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")

  // Redirect if not logged in as technician
  useEffect(() => {
    if (!currentUser || userType !== "technician") {
      router.push("/technician/login")
    }
  }, [currentUser, userType, router])

  if (!currentUser || userType !== "technician") {
    return null
  }

  // Replace the technicianTasks filter with department-based filtering
  const departmentComplaints = complaints.filter((c) => c.category === currentUser.department)

  // Update stats to show department-wide and personal stats
  const stats = {
    total: departmentComplaints.length,
    assigned: departmentComplaints.filter((t) => t.status === "assigned").length,
    inProgress: departmentComplaints.filter((t) => t.status === "in-progress").length,
    completed: departmentComplaints.filter((t) => t.status === "resolved").length,
    myTasks: departmentComplaints.filter((t) => t.technicianId === currentUser.id).length,
    myAssigned: departmentComplaints.filter((t) => t.technicianId === currentUser.id && t.status === "assigned").length,
    myInProgress: departmentComplaints.filter((t) => t.technicianId === currentUser.id && t.status === "in-progress")
      .length,
    myCompleted: departmentComplaints.filter((t) => t.technicianId === currentUser.id && t.status === "resolved")
      .length,
  }

  // Add function to get technician name
  const getTechnicianName = (technicianId?: string) => {
    if (!technicianId) return "Unassigned"
    const technician = useAppStore.getState().technicians.find((t) => t.id === technicianId)
    return technician ? `${technician.firstName} ${technician.lastName}` : "Unknown"
  }

  // Add function to assign task to current user
  const assignTaskToMe = (taskId: string) => {
    useAppStore.getState().assignComplaintToSpecificTechnician(taskId, currentUser.id)
  }

  // Update technician's completed tasks count if marking as resolved
  const updateTaskStatus = (taskId: string, newStatus: "assigned" | "in-progress" | "resolved") => {
    updateComplaint(taskId, { status: newStatus })

    // Update technician's completed tasks count if marking as resolved
    if (newStatus === "resolved" && 'completedTasks' in currentUser) {
      updateTechnician(currentUser.id, {
        completedTasks: currentUser.completedTasks + 1,
        currentWorkload: Math.max(0, currentUser.currentWorkload - 1),
      })
    }
  }

  // Update the filteredTasks to use departmentComplaints
  const filteredTasks = departmentComplaints.filter((task) => {
    const studentName = getStudentName(task.studentId)
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      studentName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0

  const userNotifications = notifications.filter(
    (n) => n.userId === currentUser.id && n.userType === "technician"
  )
  const unreadCount = userNotifications.filter((n) => !n.read).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600"></div>
              <h1 className="text-xl font-bold text-gray-900">CampusResolve</h1>
              <Badge className="bg-purple-100 text-purple-800">{currentUser.department} Dept.</Badge>
            </div>

            <div className="flex items-center space-x-4">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="relative">
                    <Bell className="h-4 w-4" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full text-xs w-4 h-4 flex items-center justify-center">{unreadCount}</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 p-0">
                  <div className="p-3 border-b font-semibold">Notifications</div>
                  <div className="max-h-72 overflow-y-auto divide-y">
                    {userNotifications.length === 0 && (
                      <div className="p-4 text-center text-gray-500 text-sm">No notifications</div>
                    )}
                    {userNotifications.map((n) => (
                      <div
                        key={n.id}
                        className={`p-3 cursor-pointer hover:bg-gray-50 ${!n.read ? "bg-blue-50" : ""}`}
                        onClick={() => {
                          markNotificationRead(n.id)
                          if (n.link) window.location.href = n.link
                        }}
                      >
                        <div className="text-sm text-gray-800">{n.message}</div>
                        <div className="text-xs text-gray-400 mt-1">{new Date(n.timestamp).toLocaleString()}</div>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
              <Link href="/technician/profile" className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={currentUser.profileImage} alt={`${currentUser.firstName} ${currentUser.lastName}`} />
                  <AvatarFallback className="bg-purple-600 text-white text-xs">
                    {currentUser.firstName[0]}
                    {currentUser.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-gray-700">
                  {currentUser.firstName} {currentUser.lastName}
                </span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {currentUser.firstName}! 🔧</h2>
          <p className="text-gray-600">
            {stats.total > 0
              ? `Department has ${stats.total} total complaints. You have ${stats.myAssigned} assigned and ${stats.myInProgress} in progress.`
              : "No complaints in your department yet. New complaints will appear here automatically."}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 text-sm font-medium">Dept. Total</p>
                  <p className="text-3xl font-bold">{stats.total}</p>
                  <p className="text-purple-200 text-xs">My Tasks: {stats.myTasks}</p>
                </div>
                <Wrench className="h-8 w-8 text-purple-200" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Assigned</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.assigned}</p>
                  <p className="text-gray-500 text-xs">My Assigned: {stats.myAssigned}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">In Progress</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
                  <p className="text-gray-500 text-xs">My Progress: {stats.myInProgress}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Completed</p>
                  <p className="text-3xl font-bold text-green-600">{stats.completed}</p>
                  <p className="text-gray-500 text-xs">My Completed: {stats.myCompleted}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Tasks List */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Assigned Tasks</CardTitle>
                    <CardDescription>Manage and update your assigned tasks</CardDescription>
                  </div>
                  <div className="flex space-x-2">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search tasks..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 w-48"
                      />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="assigned">Assigned</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="resolved">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Priority</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredTasks.length === 0 ? (
                  <div className="text-center py-12">
                    <Wrench className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      {statusFilter === "all"
                        ? "No complaints found"
                        : `No ${statusFilter.replace("-", " ")} complaints`}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {stats.total === 0
                        ? "No complaints in your department yet. New complaints will appear here when students submit them."
                        : statusFilter === "all"
                          ? "No complaints match your current search and filter criteria."
                          : `No ${statusFilter.replace("-", " ")} complaints match your criteria.`}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredTasks.map((task) => (
                      <div key={task.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1">
                            <h4 className="font-semibold text-gray-900 mb-1">{task.title}</h4>
                            <p className="text-sm text-gray-600 mb-2">{task.description}</p>

                            {task.photos && task.photos.length > 0 && (
                              <div className="mb-2">
                                <PhotoGallery photos={task.photos} title="Complaint Photos" />
                              </div>
                            )}
                            <div className="flex items-center space-x-4 text-xs text-gray-500">
                              <div className="flex items-center">
                                <MapPin className="h-3 w-3 mr-1" />
                                {task.location}
                              </div>
                              <div className="flex items-center">
                                <User className="h-3 w-3 mr-1" />
                                {getStudentName(task.studentId)} ({getStudentId(task.studentId)})
                              </div>
                              <div className="flex items-center">
                                <Calendar className="h-3 w-3 mr-1" />
                                {new Date(task.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex flex-col items-end space-y-2">
                            <div className="flex space-x-2">
                              <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                              <Badge className={getStatusColor(task.status)}>{task.status.replace("-", " ")}</Badge>
                            </div>
                            {task.technicianId && (
                              <div className="text-xs text-gray-500">
                                Assigned to: {getTechnicianName(task.technicianId)}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t">
                          <div className="flex space-x-2">
                            {task.status === "pending" && !task.technicianId && (
                              <Button
                                size="sm"
                                onClick={() => assignTaskToMe(task.id)}
                                className="bg-purple-600 hover:bg-purple-700"
                              >
                                Take This Task
                              </Button>
                            )}
                            {task.status === "assigned" && task.technicianId === currentUser.id && (
                              <Button
                                size="sm"
                                onClick={() => updateTaskStatus(task.id, "in-progress")}
                                className="bg-blue-600 hover:bg-blue-700"
                              >
                                Start Task
                              </Button>
                            )}
                            {task.status === "in-progress" && task.technicianId === currentUser.id && (
                              <Button
                                size="sm"
                                onClick={() => updateTaskStatus(task.id, "resolved")}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                Mark Complete
                              </Button>
                            )}
                            <Button variant="outline" size="sm">
                              <MessageSquare className="h-4 w-4 mr-1" />
                              Contact Student
                            </Button>
                          </div>
                          <div className="text-xs text-gray-500">
                            {task.assignedAt
                              ? `Assigned: ${new Date(task.assignedAt).toLocaleDateString()}`
                              : "Available"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Performance Card */}
            {stats.total > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                    Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Completion Rate</span>
                        <span>{completionRate}%</span>
                      </div>
                      <Progress value={completionRate} className="h-2" />
                    </div>
                    <div className="text-xs text-gray-600">
                      {stats.completed} out of {stats.total} tasks completed
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full justify-start bg-transparent" variant="outline" asChild>
                  <Link href="/technician/tasks">
                    <Calendar className="h-4 w-4 mr-2" />
                    View All Tasks
                  </Link>
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Message Center
                </Button>
                <Button className="w-full justify-start bg-transparent" variant="outline">
                  <Wrench className="h-4 w-4 mr-2" />
                  Request Tools
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            {stats.completed > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    {departmentComplaints
                      .filter((t) => t.status === "resolved")
                      .slice(0, 3)
                      .map((task) => (
                        <div key={task.id} className="flex items-center space-x-2">
                          <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                          <span className="text-gray-600">Completed: {task.title}</span>
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Tips */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">💡 Pro Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>• Update task status regularly</p>
                  <p>• Communicate with students promptly</p>
                  <p>• Report any additional issues found</p>
                  <p>• Keep tools and equipment organized</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
