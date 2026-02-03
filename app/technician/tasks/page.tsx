"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Search, Clock, CheckCircle, AlertTriangle, MapPin, User, Calendar, Trash2 } from "lucide-react"
import Link from "next/link"
import { useAppStore } from "@/lib/store"
import { PhotoGallery } from "@/components/ui/photo-gallery"

interface Task {
  id: string
  title: string
  description: string
  category: string
  priority: "low" | "medium" | "high"
  status: "assigned" | "in-progress" | "completed"
  location: string
  studentName: string
  studentId: string
  assignedAt: string
  dueDate: string
  estimatedTime: string
  completedAt?: string
  photos?: string[]
}

export default function TechnicianTasks() {
  const { currentUser, complaints, students, updateComplaint, updateTechnician, deleteComplaint } = useAppStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedPriority, setSelectedPriority] = useState("all")
  const [activeTab, setActiveTab] = useState("assigned")

  if (!currentUser) return null

  // Get department complaints and convert to tasks format
  const departmentComplaints = complaints.filter((c) => c.category === currentUser.department)

  const tasks: Task[] = departmentComplaints.map((complaint) => {
    const student = students.find((s) => s.id === complaint.studentId)
    return {
      id: complaint.id,
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      priority: complaint.priority,
      status:
        complaint.status === "resolved"
          ? "completed"
          : complaint.status === "pending"
            ? "assigned"
            : (complaint.status as "assigned" | "in-progress" | "completed"),
      location: complaint.location,
      studentName: student ? `${student.firstName} ${student.lastName}` : "Unknown Student",
      studentId: student?.studentId || "Unknown",
      assignedAt: complaint.assignedAt || complaint.createdAt,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 hours from now
      estimatedTime: "2 hours",
      completedAt: complaint.resolvedAt,
      photos: complaint.photos,
    }
  })

  const updateTaskStatus = (taskId: string, newStatus: "assigned" | "in-progress" | "completed") => {
    const statusMap = {
      assigned: "assigned",
      "in-progress": "in-progress",
      completed: "resolved",
    }

    updateComplaint(taskId, {
      status: statusMap[newStatus] as any,
      resolvedAt: newStatus === "completed" ? new Date().toISOString() : undefined,
    })

    if (newStatus === "completed" && currentUser && 'completedTasks' in currentUser) {
      updateTechnician(currentUser.id, {
        completedTasks: currentUser.completedTasks + 1,
        currentWorkload: Math.max(0, currentUser.currentWorkload - 1),
      })
    }
  }

  const handleDeleteTask = (taskId: string) => {
    deleteComplaint(taskId)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "assigned":
        return "bg-yellow-100 text-yellow-800"
      case "in-progress":
        return "bg-blue-100 text-blue-800"
      case "completed":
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "assigned":
        return <Clock className="h-4 w-4" />
      case "in-progress":
        return <AlertTriangle className="h-4 w-4" />
      case "completed":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.studentName.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesPriority = selectedPriority === "all" || task.priority === selectedPriority
    const matchesTab = activeTab === "all" || task.status === activeTab

    return matchesSearch && matchesPriority && matchesTab
  })

  const stats = {
    all: tasks.length,
    assigned: tasks.filter((t) => t.status === "assigned").length,
    "in-progress": tasks.filter((t) => t.status === "in-progress").length,
    completed: tasks.filter((t) => t.status === "completed").length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" asChild>
              <Link href="/technician/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600"></div>
              <h1 className="text-xl font-bold text-gray-900">My Tasks</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{stats.all}</div>
                <div className="text-sm text-gray-600">Total</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats.assigned}</div>
                <div className="text-sm text-gray-600">Assigned</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{stats["in-progress"]}</div>
                <div className="text-sm text-gray-600">In Progress</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                <div className="text-sm text-gray-600">Completed</div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="border-0 shadow-lg mb-6">
            <CardContent className="p-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Search tasks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Tasks List */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">Task Management</CardTitle>
              <CardDescription>View and manage all your assigned tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="all">All ({stats.all})</TabsTrigger>
                  <TabsTrigger value="assigned">Assigned ({stats.assigned})</TabsTrigger>
                  <TabsTrigger value="in-progress">In Progress ({stats["in-progress"]})</TabsTrigger>
                  <TabsTrigger value="completed">Completed ({stats.completed})</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-6">
                  {filteredTasks.length === 0 ? (
                    <div className="text-center py-12">
                      <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No tasks found</h3>
                      <p className="text-gray-600">
                        {activeTab === "all"
                          ? "No tasks have been assigned to you yet."
                          : `No ${activeTab.replace("-", " ")} tasks found.`}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredTasks.map((task) => (
                        <div key={task.id} className="p-6 border rounded-lg hover:shadow-md transition-shadow bg-white">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="text-lg font-semibold text-gray-900">{task.title}</h3>
                                <Badge className={getStatusColor(task.status)}>
                                  <div className="flex items-center space-x-1">
                                    {getStatusIcon(task.status)}
                                    <span>{task.status.replace("-", " ")}</span>
                                  </div>
                                </Badge>
                                <Badge className={getPriorityColor(task.priority)}>{task.priority}</Badge>
                              </div>
                              <p className="text-gray-600 mb-3">{task.description}</p>

                              {task.photos && task.photos.length > 0 && (
                                <div className="mb-3">
                                  <PhotoGallery photos={task.photos} title="Complaint Photos" />
                                </div>
                              )}

                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4" />
                              <span>{task.location}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4" />
                              <span>
                                {task.studentName} ({task.studentId})
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4" />
                              <span>Assigned: {new Date(task.assignedAt).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4" />
                              <span>Est. time: {task.estimatedTime}</span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="flex space-x-2">
                              {task.status === "assigned" && (
                                <Button
                                  size="sm"
                                  onClick={() => updateTaskStatus(task.id, "in-progress")}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  Start Task
                                </Button>
                              )}
                              {task.status === "in-progress" && (
                                <Button
                                  size="sm"
                                  onClick={() => updateTaskStatus(task.id, "completed")}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Mark Complete
                                </Button>
                              )}
                              {task.status === "completed" && (
                                <Button variant="destructive" size="sm" onClick={() => handleDeleteTask(task.id)}>
                                  <Trash2 className="h-4 w-4 mr-1" /> Delete
                                </Button>
                              )}
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                            </div>
                            <div className="text-xs text-gray-500">
                              Due: {new Date(task.dueDate).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
