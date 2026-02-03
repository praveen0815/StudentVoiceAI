"use client"

import { useState, useEffect, use } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  ArrowLeft, 
  User, 
  Wrench, 
  Calendar, 
  Star, 
  TrendingUp, 
  Shield,
  Phone,
  Mail,
  MapPin
} from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/lib/store"

interface TechnicianProfileViewProps {
  params: Promise<{
    id: string
  }>
}

export default function TechnicianProfileView({ params }: TechnicianProfileViewProps) {
  const router = useRouter()
  const { technicians, complaints, currentUser } = useAppStore()
  const [technician, setTechnician] = useState<any>(null)
  const [technicianComplaints, setTechnicianComplaints] = useState<any[]>([])
  const { id } = use(params)

  useEffect(() => {
    const foundTechnician = technicians.find(t => t.id === id)
    if (foundTechnician) {
      setTechnician(foundTechnician)
      
      // Get complaints assigned to this technician
      const assignedComplaints = complaints.filter(c => c.technicianId === id)
      setTechnicianComplaints(assignedComplaints)
    }
  }, [id, technicians, complaints])

  if (!currentUser) {
    router.push("/student/login")
    return null
  }

  if (!technician) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Technician Not Found</h2>
          <p className="text-gray-600 mb-4">The technician you're looking for doesn't exist.</p>
          <Button asChild>
            <Link href="/student/complaints">Back to Complaints</Link>
          </Button>
        </div>
      </div>
    )
  }

  const completedTasks = technicianComplaints.filter(c => c.status === "resolved").length
  const totalTasks = technicianComplaints.length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  const rating = totalTasks > 0 ? Math.min(5, 3 + (completionRate / 100) * 2) : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" asChild>
              <Link href="/student/complaints">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Complaints
              </Link>
            </Button>
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"></div>
              <h1 className="text-xl font-bold text-gray-900">Technician Profile</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <div className="lg:col-span-1">
              <Card className="border-0 shadow-xl">
                <CardContent className="p-6 text-center">
                  <div className="mb-6">
                    <Avatar className="h-32 w-32 mx-auto">
                      <AvatarImage 
                        src={technician.profileImage || "/placeholder-user.jpg"} 
                        alt={`${technician.firstName} ${technician.lastName}`} 
                      />
                      <AvatarFallback className="text-2xl bg-gradient-to-r from-purple-500 to-blue-600 text-white">
                        {technician.firstName[0]}
                        {technician.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {technician.firstName} {technician.lastName}
                  </h2>
                  <Badge className="mb-2 bg-purple-100 text-purple-800">{technician.department} Technician</Badge>
                  <p className="text-sm text-gray-600 mb-4">{technician.specialization}</p>

                  {rating > 0 && (
                    <div className="flex items-center justify-center space-x-1 mb-4">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-lg font-semibold">{rating.toFixed(1)}</span>
                      <span className="text-sm text-gray-600">rating</span>
                    </div>
                  )}

                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center justify-center space-x-2">
                      <Wrench className="h-4 w-4" />
                      <span>{technician.experience} years experience</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Since {new Date(technician.joinDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <Shield className="h-4 w-4" />
                      <span>ID: {technician.employeeId}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-purple-600">{totalTasks}</div>
                        <div className="text-xs text-gray-600">Total Tasks</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
                        <div className="text-xs text-gray-600">Completed</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Performance Stats */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2 text-green-500" />
                    Performance Statistics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Task Completion Rate</span>
                      <span>{completionRate}%</span>
                    </div>
                    <Progress value={completionRate} className="h-2" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{technician.currentWorkload}</div>
                      <div className="text-xs text-gray-600">Current Workload</div>
                    </div>
                    <div className="p-4 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{technician.completedTasks}</div>
                      <div className="text-xs text-gray-600">Completed Tasks</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Information */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <User className="h-5 w-5 mr-2 text-blue-500" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{technician.email}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{technician.phone}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{technician.department} Department</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Work */}
              {technicianComplaints.length > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">Recent Work</CardTitle>
                    <CardDescription>Recent complaints handled by this technician</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {technicianComplaints.slice(0, 5).map((complaint) => (
                        <div key={complaint.id} className="p-3 border rounded-lg">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-semibold text-sm">{complaint.title}</h4>
                            <Badge className={complaint.status === "resolved" ? "bg-green-100 text-green-800" : "bg-blue-100 text-blue-800"}>
                              {complaint.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600">{complaint.description}</p>
                          <div className="flex items-center space-x-4 text-xs text-gray-500 mt-2">
                            <span>{complaint.category}</span>
                            <span>{complaint.priority} priority</span>
                            <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 