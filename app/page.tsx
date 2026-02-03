"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GraduationCap, Wrench, ArrowRight, MessageSquare, BarChart3, Users } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  const [selectedRole, setSelectedRole] = useState<"student" | "technician" | null>(null)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"></div>
              <h1 className="text-xl font-bold text-gray-900">CampusResolve</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link href="/about">About</Link>
              </Button>
              <Button variant="ghost" asChild>
                <Link href="/contact">Contact</Link>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Smart Campus
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {" "}
              Complaint{" "}
            </span>
            Resolution
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
            AI-powered system that automatically categorizes and routes campus complaints to the right departments,
            ensuring faster resolution and better campus experience.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-2xl mx-auto mb-12">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">95%</div>
              <div className="text-sm text-gray-600">Faster Resolution</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">24/7</div>
              <div className="text-sm text-gray-600">AI Support</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-indigo-600">100%</div>
              <div className="text-sm text-gray-600">Automated Routing</div>
            </div>
          </div>
        </div>

        {/* Role Selection */}
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-semibold text-center mb-8 text-gray-900">Choose Your Role to Get Started</h3>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Student Card */}
            <Card
              className={`cursor-pointer transition-all duration-300 hover:shadow-xl border-2 ${
                selectedRole === "student" ? "border-blue-500 shadow-lg" : "border-gray-200"
              }`}
              onClick={() => setSelectedRole("student")}
            >
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 flex items-center justify-center">
                  <GraduationCap className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-gray-900">Student Portal</CardTitle>
                <CardDescription className="text-gray-600">
                  Submit and track your campus complaints with AI assistance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="h-5 w-5 text-blue-500" />
                    <span className="text-sm text-gray-700">AI-powered complaint submission</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="h-5 w-5 text-blue-500" />
                    <span className="text-sm text-gray-700">Real-time status tracking</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-blue-500" />
                    <span className="text-sm text-gray-700">Complaint history dashboard</span>
                  </div>
                </div>
                {selectedRole === "student" && (
                  <div className="pt-4 space-y-2">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700" asChild>
                      <Link href="/student/login">
                        Login <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="outline" className="w-full bg-transparent" asChild>
                      <Link href="/student/signup">Create Account</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Technician Card */}
            <Card
              className={`cursor-pointer transition-all duration-300 hover:shadow-xl border-2 ${
                selectedRole === "technician" ? "border-purple-500 shadow-lg" : "border-gray-200"
              }`}
              onClick={() => setSelectedRole("technician")}
            >
              <CardHeader className="text-center pb-4">
                <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center">
                  <Wrench className="h-8 w-8 text-white" />
                </div>
                <CardTitle className="text-2xl text-gray-900">Technician Portal</CardTitle>
                <CardDescription className="text-gray-600">
                  Manage and resolve assigned complaints efficiently
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <BarChart3 className="h-5 w-5 text-purple-500" />
                    <span className="text-sm text-gray-700">Task management dashboard</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Users className="h-5 w-5 text-purple-500" />
                    <span className="text-sm text-gray-700">Automatic task assignment</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <MessageSquare className="h-5 w-5 text-purple-500" />
                    <span className="text-sm text-gray-700">Direct student communication</span>
                  </div>
                </div>
                {selectedRole === "technician" && (
                  <div className="pt-4 space-y-2">
                    <Button className="w-full bg-purple-600 hover:bg-purple-700" asChild>
                      <Link href="/technician/login">
                        Login <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                    <Button variant="outline" className="w-full bg-transparent" asChild>
                      <Link href="/technician/signup">Create Account</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12 text-gray-900">How It Works</h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-bold text-blue-600">1</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Submit Complaint</h4>
              <p className="text-gray-600">Use our AI chatbot to describe your issue in natural language</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-bold text-purple-600">2</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">AI Classification</h4>
              <p className="text-gray-600">System automatically categorizes and routes to the right department</p>
            </div>
            <div className="text-center">
              <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <span className="text-xl font-bold text-green-600">3</span>
              </div>
              <h4 className="text-xl font-semibold mb-2">Quick Resolution</h4>
              <p className="text-gray-600">Technicians receive and resolve issues efficiently</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="h-6 w-6 rounded bg-gradient-to-r from-blue-600 to-purple-600"></div>
            <span className="text-lg font-semibold">CampusResolve</span>
          </div>
          <p className="text-gray-400">Making campus life better, one complaint at a time.</p>
        </div>
      </footer>
    </div>
  )
}
