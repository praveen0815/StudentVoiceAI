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
import { User, Mail, GraduationCap, Calendar, Camera, Save, ArrowLeft, Edit3, Shield } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/lib/store"
import { ProfilePhotoUpload } from "@/components/ui/profile-photo-upload"

export default function StudentProfile() {
  const router = useRouter()
  const { currentUser, userType, updateStudent, complaints } = useAppStore()
  const [isEditing, setIsEditing] = useState(false)
  const [tempData, setTempData] = useState(currentUser as any)

  // Redirect if not logged in as student
  useEffect(() => {
    if (!currentUser || userType !== "student") {
      router.push("/student/login")
    } else {
      setTempData(currentUser as any)
    }
  }, [currentUser, userType, router])

  if (!currentUser || userType !== "student") {
    return null
  }

  // Calculate student statistics
  const studentComplaints = complaints.filter((c) => c.studentId === currentUser.id)
  const resolvedComplaints = studentComplaints.filter((c) => c.status === "resolved").length

  const handleSave = () => {
    if (tempData && currentUser) {
      updateStudent(currentUser.id, tempData as any)
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setTempData(currentUser)
    setIsEditing(false)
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
                  <Badge className="mb-4 bg-blue-100 text-blue-800">{tempData?.department}</Badge>

                  <div className="space-y-3 text-sm text-gray-600">
                    <div className="flex items-center justify-center space-x-2">
                      <GraduationCap className="h-4 w-4" />
                      <span>Year {(tempData as any)?.year} Student</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Joined {new Date(tempData?.joinDate || "").toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center justify-center space-x-2">
                      <Shield className="h-4 w-4" />
                      <span>ID: {(tempData as any)?.studentId}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-blue-600">{studentComplaints.length}</div>
                        <div className="text-xs text-gray-600">Total Complaints</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">{resolvedComplaints}</div>
                        <div className="text-xs text-gray-600">Resolved</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Profile Details */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-xl">Profile Information</CardTitle>
                      <CardDescription>Manage your personal information and preferences</CardDescription>
                    </div>
                    <div className="flex space-x-2">
                      {!isEditing ? (
                        <Button onClick={() => setIsEditing(true)} className="bg-blue-600 hover:bg-blue-700">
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
                      <User className="h-5 w-5 mr-2 text-blue-600" />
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
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <Mail className="h-5 w-5 mr-2 text-blue-600" />
                      Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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

                  {/* Academic Information */}
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      <GraduationCap className="h-5 w-5 mr-2 text-blue-600" />
                      Academic Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="studentId">Student ID</Label>
                        <div className="p-2 bg-gray-50 rounded-md text-gray-600">{(currentUser as any).studentId}</div>
                        <p className="text-xs text-gray-500">Student ID cannot be changed</p>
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
                              <SelectItem value="Computer Science">Computer Science</SelectItem>
                              <SelectItem value="Electrical Engineering">Electrical Engineering</SelectItem>
                              <SelectItem value="Mechanical Engineering">Mechanical Engineering</SelectItem>
                              <SelectItem value="Civil Engineering">Civil Engineering</SelectItem>
                              <SelectItem value="Business Administration">Business Administration</SelectItem>
                              <SelectItem value="Liberal Arts">Liberal Arts</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">{currentUser.department}</div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="year">Academic Year</Label>
                        {isEditing ? (
                          <Select
                            value={(tempData as any)?.year || ""}
                            onValueChange={(value) => tempData && setTempData({ ...tempData, year: value })}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="1">1st Year</SelectItem>
                              <SelectItem value="2">2nd Year</SelectItem>
                              <SelectItem value="3">3rd Year</SelectItem>
                              <SelectItem value="4">4th Year</SelectItem>
                              <SelectItem value="graduate">Graduate</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <div className="p-2 bg-gray-50 rounded-md">Year {(currentUser as any).year}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
