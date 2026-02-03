"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { User, Wrench, Calendar, Camera, Save, ArrowLeft, Edit3, Shield, Star, TrendingUp } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/lib/store"
import { ProfilePhotoUpload } from "@/components/ui/profile-photo-upload"

export default function TechnicianProfile() {
  const router = useRouter()
  const { currentUser, userType, updateTechnician, complaints } = useAppStore()
  const [isEditing, setIsEditing] = useState(false)
  const [tempData, setTempData] = useState(currentUser as any)

  // Redirect if not logged in as technician
  useEffect(() => {
    if (!currentUser || userType !== "technician") {
      router.push("/technician/login")
    } else {
      setTempData(currentUser)
    }
  }, [currentUser, userType, router])

  if (!currentUser || userType !== "technician") {
    return null
  }

  // Calculate technician statistics from actual complaints
  const technicianTasks = complaints.filter((c) => c.technicianId === currentUser.id)
  const completedTasks = technicianTasks.filter((c) => c.status === "resolved").length
  const totalTasks = technicianTasks.length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
  // Calculate average rating from all rated complaints
  const ratings = technicianTasks.filter((c) => typeof c.rating === "number").map((c) => c.rating as number)
  const avgRating = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length) : 0

  const handleSave = () => {
    if (tempData && currentUser) {
      updateTechnician(currentUser.id, tempData as any)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setTempData(currentUser)
    setIsEditing(false)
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
              <h1 className="text-xl font-bold text-gray-900">My Profile</h1>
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
                  <ProfilePhotoUpload
                    currentImage={tempData?.profileImage}
                    onImageChange={(imageUrl) => tempData && setTempData({ ...tempData, profileImage: imageUrl })}
                    firstName={tempData?.firstName || ""}
                    lastName={tempData?.lastName || ""}
                    isEditing={isEditing}
                    size="lg"
                    className="mb-6"
                  />

                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    {tempData?.firstName} {tempData?.lastName}
                  </h2>
                  <Badge className="mb-2 bg-purple-100 text-purple-800">{tempData?.department} Technician</Badge>
                  <p className="text-sm text-gray-600 mb-4">{(tempData as any)?.specialization}</p>

                  {avgRating > 0 && (
                    <div className="flex items-center justify-center space-x-1 mb-4">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-lg font-semibold">{avgRating.toFixed(1)}</span>
                      <span className="text-sm text-gray-600">rating</span>
                    </div>
                  )}

                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center justify-center space-x-2">
                      <Wrench className="h-4 w-4" />
                                                  <span>{(tempData as any)?.experience} experience</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Since {new Date(tempData?.joinDate || "").toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <Shield className="h-4 w-4" />
                                                <span>ID: {(tempData as any)?.employeeId}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <div className="grid grid-cols-2 gap-4 text-center mb-4">
                      <div>
                        <div className="text-2xl font-bold text-purple-600">{totalTasks}</div>
                        <div className="text-xs text-gray-600">Total Tasks</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">{completedTasks}</div>
                        <div className="text-xs text-gray-600">Completed</div>
                      </div>
                    </div>
                    {totalTasks > 0 && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Completion Rate</span>
                          <span>{completionRate}%</span>
                        </div>
                        <Progress value={completionRate} className="h-2" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Profile Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Profile Information</CardTitle>
                      <CardDescription>Manage your professional information and skills</CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      {!isEditing ? (
                        <Button onClick={() => setIsEditing(true)} className="bg-purple-600 hover:bg-purple-700">
                          <Edit3 className="h-4 w-4 mr-2" />
                          Edit Profile
                        </Button>
                      ) : (
                        <>
                          <Button variant="outline" onClick={handleCancel}>
                            Cancel
                          </Button>
                          <Button onClick={handleSave} className="bg-green-600 hover:bg-green-700">
                            <Save className="h-4 w-4 mr-2" />
                            Save Changes
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                  {/* Personal Information */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <User className="h-5 w-5 mr-2 text-purple-600" />
                      Personal Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First Name</Label>
                        {isEditing ? (
                          <Input
                            id="firstName"
                            value={tempData?.firstName || ""}
                            onChange={(e) => tempData && setTempData({ ...tempData, firstName: e.target.value })}
                          />
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">{currentUser.firstName}</div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last Name</Label>
                        {isEditing ? (
                          <Input
                            id="lastName"
                            value={tempData?.lastName || ""}
                            onChange={(e) => tempData && setTempData({ ...tempData, lastName: e.target.value })}
                          />
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">{currentUser.lastName}</div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <div className="p-2 bg-gray-50 rounded-md text-gray-600">{currentUser.email}</div>
                        <p className="text-xs text-gray-500">Email cannot be changed</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number</Label>
                        {isEditing ? (
                          <Input
                            id="phone"
                            value={tempData?.phone || ""}
                            onChange={(e) => tempData && setTempData({ ...tempData, phone: e.target.value })}
                          />
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">{currentUser.phone}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Professional Information */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Wrench className="h-5 w-5 mr-2 text-purple-600" />
                      Professional Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="employeeId">Employee ID</Label>
                        <div className="p-2 bg-gray-50 rounded-md text-gray-600">{(currentUser as any).employeeId}</div>
                        <p className="text-xs text-gray-500">Employee ID cannot be changed</p>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="department">Department</Label>
                        {isEditing ? (
                          <Select
                            value={tempData?.department || ""}
                            onValueChange={(value) => tempData && setTempData({ ...tempData, department: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Electrical">Electrical</SelectItem>
                              <SelectItem value="IT">IT & Network</SelectItem>
                              <SelectItem value="Hostel">Hostel Management</SelectItem>
                              <SelectItem value="Canteen">Canteen Services</SelectItem>
                              <SelectItem value="Transport">Transport</SelectItem>
                              <SelectItem value="General">General Maintenance</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">{currentUser.department}</div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="specialization">Specialization</Label>
                        {isEditing ? (
                          <Input
                            id="specialization"
                            value={(tempData as any)?.specialization || ""}
                            onChange={(e) => tempData && setTempData({ ...tempData, specialization: e.target.value })}
                          />
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">{(currentUser as any).specialization}</div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="experience">Years of Experience</Label>
                        {isEditing ? (
                          <Select
                            value={(tempData as any)?.experience || ""}
                            onValueChange={(value) => tempData && setTempData({ ...tempData, experience: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="0-1 years">0-1 years</SelectItem>
                              <SelectItem value="2-5 years">2-5 years</SelectItem>
                              <SelectItem value="6-10 years">6-10 years</SelectItem>
                              <SelectItem value="10+ years">10+ years</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">{(currentUser as any).experience}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Metrics */}
              {totalTasks > 0 && (
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center">
                      <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
                      Performance Metrics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Task Completion</span>
                          <span>{completionRate}%</span>
                        </div>
                        <Progress value={completionRate} className="h-2" />
                      </div>
                      {avgRating > 0 && (
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Performance Rating</span>
                            <span>{avgRating.toFixed(1)}/5.0</span>
                          </div>
                          <Progress value={(avgRating / 5) * 100} className="h-2" />
                        </div>
                      )}
                      <div className="text-xs text-gray-600">
                        Based on {totalTasks} total tasks with {completedTasks} completed
                      </div>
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
