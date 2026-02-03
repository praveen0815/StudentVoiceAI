"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowLeft,
  Search,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar,
  MapPin,
  User,
  MessageSquare,
  Eye,
  Wrench,
  Star,
} from "lucide-react"
import Link from "next/link"
import { useAppStore } from "@/lib/store"
import { PhotoGallery } from "@/components/ui/photo-gallery"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface ComplaintDisplay {
  id: string
  title: string
  description: string
  category: string
  priority: "low" | "medium" | "high"
  status: "pending" | "in-progress" | "resolved" | "assigned"
  location: string
  photos?: string[]
  createdAt: string
  updatedAt: string
  technicianId?: string
  technicianName?: string
  estimatedResolution?: string
  rating?: number
}

export default function StudentComplaints() {
  const { complaints, technicians, currentUser, updateComplaint, deleteComplaint, rateTechnician, deletedResolvedComplaints } = useAppStore()
  
  // Filter complaints for current student
  const studentComplaints = complaints.filter(complaint => complaint.studentId === currentUser?.id)
  
  // Include deleted resolved complaints (full snapshots) for this student
  const studentDeletedComplaints = deletedResolvedComplaints.filter(
    (c) => c.studentId === currentUser?.id
  )

  // Combine active and deleted complaints (snapshots keep original details)
  const allStudentComplaints = [...studentComplaints, ...studentDeletedComplaints]
  
  // Add technician names to complaints
  const complaintsWithTechnicians: ComplaintDisplay[] = allStudentComplaints.map(complaint => {
    const technician = technicians.find(t => t.id === complaint.technicianId)
    return {
      ...complaint,
      technicianId: complaint.technicianId,
      technicianName: technician ? `${technician.firstName} ${technician.lastName}` : undefined,
    }
  })

  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedPriority, setSelectedPriority] = useState("all")
  const [activeTab, setActiveTab] = useState("all")

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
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

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />
      case "in-progress":
        return <AlertCircle className="h-4 w-4" />
      case "resolved":
        return <CheckCircle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }


  const filteredComplaints = complaintsWithTechnicians.filter((complaint) => {
    const title = (complaint.title || "").toLowerCase()
    const category = (complaint.category || "").toLowerCase()
    const location = (complaint.location || "").toLowerCase()
    const term = (searchTerm || "").toLowerCase()

    const matchesSearch =
      title.includes(term) ||
      category.includes(term) ||
      location.includes(term)

    const matchesCategory = selectedCategory === "all" || complaint.category === selectedCategory
    const matchesPriority = selectedPriority === "all" || complaint.priority === selectedPriority
    const matchesTab = activeTab === "all" || complaint.status === activeTab

    return matchesSearch && matchesCategory && matchesPriority && matchesTab
  })

  const stats = {
    all: complaints.length,
    pending: complaints.filter((c) => c.status === "pending").length,
    "in-progress": complaints.filter((c) => c.status === "in-progress").length,
    resolved: complaints.filter((c) => c.status === "resolved").length,
  }

  // Find the first resolved active complaint (exclude deleted snapshots) without a rating
  const unratedResolved = studentComplaints.find(
    (c) => c.status === "resolved" && c.technicianId && typeof c.rating !== "number"
  )
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false)
  const [ratingValue, setRatingValue] = useState(0)
  useEffect(() => {
    if (unratedResolved) setRatingDialogOpen(true)
  }, [unratedResolved])

  const handleSubmitRating = () => {
    if (unratedResolved && ratingValue > 0) {
      rateTechnician(unratedResolved.id, ratingValue)
      setRatingDialogOpen(false)
      setRatingValue(0)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" asChild>
              <Link href="/student/dashboard">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Link>
            </Button>
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"></div>
              <h1 className="text-xl font-bold text-gray-900">My Complaints</h1>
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
                <div className="text-2xl font-bold text-blue-600">{stats.all}</div>
                <div className="text-sm text-gray-600">Total</div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                <div className="text-sm text-gray-600">Pending</div>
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
                <div className="text-2xl font-bold text-green-600">{stats.resolved}</div>
                <div className="text-sm text-gray-600">Resolved</div>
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
                    placeholder="Search complaints..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="IT">IT</SelectItem>
                    <SelectItem value="Hostel">Hostel</SelectItem>
                    <SelectItem value="Canteen">Canteen</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedPriority} onValueChange={setSelectedPriority}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Priorities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Complaints List */}
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">Complaint History</CardTitle>
              <CardDescription>View and track all your submitted complaints</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="all">All ({stats.all})</TabsTrigger>
                  <TabsTrigger value="pending">Pending ({stats.pending})</TabsTrigger>
                  <TabsTrigger value="in-progress">In Progress ({stats["in-progress"]})</TabsTrigger>
                  <TabsTrigger value="resolved">Resolved ({stats.resolved})</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="mt-6">
                  {filteredComplaints.length === 0 ? (
                    <div className="text-center py-12">
                      <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No complaints found</h3>
                      <p className="text-gray-600 mb-4">
                        {activeTab === "all"
                          ? "You haven't submitted any complaints yet."
                          : `No ${activeTab.replace("-", " ")} complaints found.`}
                      </p>
                      <Button asChild className="bg-blue-600 hover:bg-blue-700">
                        <Link href="/student/complaint">Submit Your First Complaint</Link>
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredComplaints.map((complaint) => (
                        <div
                          key={complaint.id}
                          className="p-6 border rounded-lg hover:shadow-md transition-shadow bg-white"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <h3 className="text-lg font-semibold text-gray-900">{complaint.title}</h3>
                                <Badge className={getStatusColor(complaint.status || "") }>
                                  <div className="flex items-center space-x-1">
                                    {getStatusIcon(complaint.status || "")}
                                    <span>{(complaint.status || "").replace("-", " ")}</span>
                                  </div>
                                </Badge>
                                <Badge className={getPriorityColor(complaint.priority || "")}>{complaint.priority || ""}</Badge>
                              </div>
                              <p className="text-gray-600 mb-3">{complaint.description}</p>
                              {complaint.photos && complaint.photos.length > 0 && (
                                <div className="mb-3">
                                  <PhotoGallery photos={complaint.photos} />
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                            <div className="flex items-center space-x-2">
                              <MapPin className="h-4 w-4" />
                              <span>{complaint.location}</span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Calendar className="h-4 w-4" />
                              <span>Created: {new Date(complaint.createdAt).toLocaleDateString()}</span>
                            </div>
                            {complaint.technicianName && (
                              <div className="flex items-center space-x-2">
                                <User className="h-4 w-4" />
                                <span>Assigned to: {complaint.technicianName}</span>
                              </div>
                            )}
                            {complaint.estimatedResolution && (
                              <div className="flex items-center space-x-2">
                                <Clock className="h-4 w-4" />
                                <span>
                                  Est. completion: {new Date(complaint.estimatedResolution).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline">{complaint.category}</Badge>
                              <span className="text-xs text-gray-500">ID: CMP-{complaint.id.padStart(6, "0")}</span>
                            </div>
                            <div className="flex space-x-2">
                              <Button variant="outline" size="sm">
                                <Eye className="h-4 w-4 mr-1" />
                                View Details
                              </Button>
                              {complaint.technicianName && (
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/student/technician/${complaint.technicianId}`}>
                                    <Wrench className="h-4 w-4 mr-1" />
                                    View Technician
                                  </Link>
                                </Button>
                              )}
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


      {/* Rate Technician Dialog */}
      <Dialog open={ratingDialogOpen} onOpenChange={setRatingDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate Your Technician</DialogTitle>
          </DialogHeader>
          {unratedResolved && (
            <div className="space-y-4">
              <div className="text-gray-700 font-medium">
                Please rate the service for your complaint:
                <span className="block mt-2 text-blue-700 font-semibold">{unratedResolved.title}</span>
              </div>
              <div className="flex items-center space-x-2 justify-center">
                {[1,2,3,4,5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRatingValue(star)}
                    className={star <= ratingValue ? "text-yellow-500" : "text-gray-300"}
                  >
                    <Star className="h-8 w-8" fill={star <= ratingValue ? "#facc15" : "none"} />
                  </button>
                ))}
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setRatingDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleSubmitRating} disabled={ratingValue === 0}>Submit Rating</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
