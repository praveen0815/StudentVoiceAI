"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  MessageSquare,
  Plus,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Bell,
  User,
  LogOut,
  Search,
  Edit,
  Trash2,
  Wrench,
  Eye,
} from "lucide-react"
import Link from "next/link"
import { Input } from "@/components/ui/input"
import { useAppStore } from "@/lib/store"
import { useRouter } from "next/navigation"
import { PhotoGallery } from "@/components/ui/photo-gallery"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { PhotoUpload } from "@/components/ui/photo-upload"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function StudentDashboard() {
  const router = useRouter()
  const { currentUser, userType, complaints, technicians, logout, notifications, markNotificationRead, updateComplaint, deleteComplaint, deletedResolvedComplaints } = useAppStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [editingComplaint, setEditingComplaint] = useState<any>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [complaintToDelete, setComplaintToDelete] = useState<any>(null)
  const [editFormData, setEditFormData] = useState({
    title: "",
    description: "",
    category: "",
    priority: "medium" as "low" | "medium" | "high",
    location: "",
    photos: [] as string[],
  })

  // Redirect if not logged in as student
  useEffect(() => {
    if (!currentUser || userType !== "student") {
      router.push("/student/login")
    }
  }, [currentUser, userType, router])

  if (!currentUser || userType !== "student") {
    return null
  }

  // Filter complaints for current student
  const studentComplaints = complaints.filter((c) => c.studentId === currentUser.id)
  
  // Count deleted resolved complaints for this student
  const deletedResolvedCount = deletedResolvedComplaints.filter(
    deletedComplaint => deletedComplaint.studentId === currentUser.id
  ).length

  const stats = {
    total: studentComplaints.length + deletedResolvedCount,
    pending: studentComplaints.filter((c) => c.status === "pending").length,
    inProgress: studentComplaints.filter((c) => c.status === "in-progress" || c.status === "assigned").length,
    resolved: studentComplaints.filter((c) => c.status === "resolved").length + deletedResolvedCount,
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "assigned":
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

  const getTechnicianName = (technicianId?: string) => {
    if (!technicianId) return "Not assigned"
    const technician = technicians.find((t) => t.id === technicianId)
    return technician ? `${technician.firstName} ${technician.lastName}` : "Unknown"
  }

  const filteredComplaints = studentComplaints.filter(
    (complaint) =>
      complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      complaint.category.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleEditComplaint = (complaint: any) => {
    setEditingComplaint(complaint)
    setEditFormData({
      title: complaint.title,
      description: complaint.description,
      category: complaint.category,
      priority: complaint.priority,
      location: complaint.location,
      photos: complaint.photos || [],
    })
    setIsEditDialogOpen(true)
  }

  const handleSaveEdit = () => {
    if (editingComplaint) {
      updateComplaint(editingComplaint.id, {
        title: editFormData.title,
        description: editFormData.description,
        category: editFormData.category,
        priority: editFormData.priority,
        location: editFormData.location,
        photos: editFormData.photos,
      })
      setIsEditDialogOpen(false)
      setEditingComplaint(null)
    }
  }

  const handleDeleteComplaint = (complaint: any) => {
    setComplaintToDelete(complaint)
    setIsDeleteDialogOpen(true)
  }

  const confirmDelete = () => {
    if (complaintToDelete) {
      deleteComplaint(complaintToDelete.id)
      setIsDeleteDialogOpen(false)
      setComplaintToDelete(null)
    }
  }

  const canEditComplaint = (complaint: any) => {
    return complaint.status === "pending" || complaint.status === "assigned"
  }

  const canDeleteComplaint = (complaint: any) => {
    return complaint.status === "pending" || complaint.status === "resolved"
  }

  const userNotifications = notifications.filter(
    (n) => n.userId === currentUser.id && n.userType === "student"
  )
  const unreadCount = userNotifications.filter((n) => !n.read).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"></div>
              <h1 className="text-xl font-bold text-gray-900">CampusResolve</h1>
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
              <Link href="/student/profile" className="flex items-center space-x-2 cursor-pointer">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={currentUser.profileImage} alt={`${currentUser.firstName} ${currentUser.lastName}`} />
                  <AvatarFallback className="bg-blue-600 text-white text-xs">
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {currentUser.firstName}! 👋</h2>
          <p className="text-gray-600">Here's an overview of your complaints and campus issues.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Link href="/student/complaints">
            <Card className="border-0 shadow-lg bg-gradient-to-r from-blue-500 to-blue-600 text-white cursor-pointer hover:shadow-xl transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm font-medium">Total Complaints</p>
                    <p className="text-3xl font-bold">{stats.total}</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-blue-200" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Card className="border-0 shadow-lg cursor-pointer hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Pending</p>
                  <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg cursor-pointer hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">In Progress</p>
                  <p className="text-3xl font-bold text-blue-600">{stats.inProgress}</p>
                </div>
                <AlertCircle className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg cursor-pointer hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Resolved</p>
                  <p className="text-3xl font-bold text-green-600">{stats.resolved}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Recent Complaints</CardTitle>
                    <CardDescription>Track the status of your submitted complaints</CardDescription>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search complaints..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 w-64"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredComplaints.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No complaints yet</h3>
                    <p className="text-gray-600 mb-4">
                      You haven't submitted any complaints yet. Start by submitting your first complaint.
                    </p>
                    <Button asChild className="bg-blue-600 hover:bg-blue-700">
                      <Link href="/student/complaint">Submit Your First Complaint</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredComplaints.slice(0, 5).map((complaint) => (
                      <div key={complaint.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{complaint.title}</h4>
                          <div className="flex space-x-2">
                            <Badge className={getPriorityColor(complaint.priority)}>{complaint.priority}</Badge>
                            <Badge className={getStatusColor(complaint.status)}>
                              {complaint.status.replace("-", " ")}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{complaint.description}</p>
                        {complaint.photos && complaint.photos.length > 0 && (
                          <div className="mb-2">
                            <PhotoGallery photos={complaint.photos} />
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="space-y-1">
                            <div>Category: {complaint.category}</div>
                            <div>Assigned to: {getTechnicianName(complaint.technicianId)}</div>
                          </div>
                          <span>Created: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex space-x-2 mt-3">
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                          {complaint.technicianId && (
                            <Button variant="outline" size="sm" asChild>
                              <Link href={`/student/technician/${complaint.technicianId}`}>
                                <Wrench className="h-4 w-4 mr-1" />
                                View Technician
                              </Link>
                            </Button>
                          )}
                          {canEditComplaint(complaint) && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEditComplaint(complaint)}
                            >
                              <Edit className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                          )}
                          {canDeleteComplaint(complaint) && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDeleteComplaint(complaint)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                    <div className="text-center pt-4">
                      <Button variant="ghost" asChild className="text-blue-600 hover:text-blue-700">
                        <Link href="/student/complaints">
                          <MessageSquare className="h-4 w-4 mr-2" />
                          View Complaint History
                        </Link>
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* New Complaint Button */}
            <Card className="border-0 shadow-lg bg-gradient-to-r from-purple-500 to-purple-600 text-white">
              <CardContent className="p-6">
                <div className="text-center">
                  <Plus className="h-12 w-12 mx-auto mb-4 text-purple-200" />
                  <h3 className="text-lg font-semibold mb-2">Submit New Complaint</h3>
                  <p className="text-purple-100 text-sm mb-4">
                    Use our AI assistant to quickly submit and categorize your complaint
                  </p>
                  <Button className="w-full bg-white text-purple-600 hover:bg-gray-100" asChild>
                    <Link href="/student/complaint">Start Complaint</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Resolution Rate */}
            {stats.total > 0 && (
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                    Resolution Rate
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Overall Progress</span>
                        <span>{Math.round((stats.resolved / stats.total) * 100)}%</span>
                      </div>
                      <Progress value={(stats.resolved / stats.total) * 100} className="h-2" />
                    </div>
                    <div className="text-xs text-gray-600">
                      {stats.resolved} out of {stats.total} complaints resolved
                      {deletedResolvedCount > 0 && (
                        <div className="text-xs text-gray-500 mt-1">
                          ({deletedResolvedCount} deleted after completion)
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Tips */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg">💡 Quick Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm text-gray-600">
                  <p>• Be specific when describing your issue</p>
                  <p>• Include location details for faster resolution</p>
                  <p>• Check complaint status regularly</p>
                  <p>• Use the AI assistant for better categorization</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Edit Complaint Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Complaint</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={editFormData.title}
                onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                placeholder="Brief description of the issue"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                value={editFormData.description}
                onChange={(e) => setEditFormData({ ...editFormData, description: e.target.value })}
                placeholder="Detailed description of the problem"
                className="w-full p-3 border border-gray-300 rounded-md resize-none h-32"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={editFormData.category}
                  onValueChange={(value) => setEditFormData({ ...editFormData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="IT">IT</SelectItem>
                    <SelectItem value="Hostel">Hostel</SelectItem>
                    <SelectItem value="Canteen">Canteen</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="priority">Priority</Label>
                <Select
                  value={editFormData.priority}
                  onValueChange={(value) => setEditFormData({ ...editFormData, priority: value as "low" | "medium" | "high" })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={editFormData.location}
                onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                placeholder="Where is this issue located?"
              />
            </div>
            <div>
              <Label>Photos</Label>
              <PhotoUpload
                photos={editFormData.photos}
                onPhotosChange={(photos) => setEditFormData({ ...editFormData, photos })}
                maxPhotos={5}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Complaint</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              Are you sure you want to delete this complaint? This action cannot be undone.
            </p>
            {complaintToDelete && (
              <div className="mt-4 p-3 bg-gray-50 rounded-md">
                <p className="font-medium">{complaintToDelete.title}</p>
                <p className="text-sm text-gray-600">{complaintToDelete.description}</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
