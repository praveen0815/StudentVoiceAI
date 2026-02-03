"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Send, Bot, User, ArrowLeft, Zap, CheckCircle, Clock, MapPin, Camera } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useAppStore } from "@/lib/store"
import { PhotoUpload } from "@/components/ui/photo-upload"

interface Message {
  id: string
  type: "user" | "bot"
  content: string
  timestamp: Date
  category?: string
  priority?: string
  location?: string
}

export default function ComplaintSubmission() {
  const router = useRouter()
  const { currentUser, userType, addComplaint } = useAppStore()

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      type: "bot",
      content:
        "Hi! I'm your AI assistant. I'll help you submit your complaint and make sure it reaches the right department. What issue would you like to report today?",
      timestamp: new Date(),
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [complaintData, setComplaintData] = useState({
    category: "",
    priority: "",
    location: "",
    description: "",
    photos: [] as string[],
  })
  const [isSubmitted, setIsSubmitted] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [isReadyToSubmit, setIsReadyToSubmit] = useState(false)

  // Redirect if not logged in as student
  useEffect(() => {
    if (!currentUser || userType !== "student") {
      router.push("/student/login")
    }
  }, [currentUser, userType, router])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  if (!currentUser || userType !== "student") {
    return null
  }

  const detectSmallTalkIntent = (message: string) => {
    const text = message.trim().toLowerCase()
    const greetingKeywords = [
      "hi",
      "hello",
      "hey",
      "yo",
      "good morning",
      "good afternoon",
      "good evening",
      "namaste",
      "hola",
      "sup"
    ]
    const thanksKeywords = ["thanks", "thank you", "thx", "ty", "much appreciated"]

    if (greetingKeywords.some(k => text === k || text.startsWith(k + " ") || text.endsWith(" " + k))) {
      return "greeting" as const
    }
    if (thanksKeywords.some(k => text.includes(k))) {
      return "thanks" as const
    }
    return "unknown" as const
  }

  const classifyComplaint = (message: string) => {
    const text = message.toLowerCase()
    let category = "General"
    let priority = "medium"

    // Expanded keyword/phrase lists
    const electricalKeywords = [
      "electrical", "power", "ac", "fan", "light", "socket", "wiring", "heater", "switch", "fuse", "circuit", "voltage", "current", "inverter", "generator", "power cut", "no electricity", "short circuit"
    ]
    const itKeywords = [
      "wifi", "wi-fi", "internet", "computer", "network", "server", "software", "printer", "projector", "laptop", "desktop", "mouse", "keyboard", "slow internet", "no internet", "login issue", "email", "website", "portal"
    ]
    const hostelKeywords = [
      "hostel", "room", "water", "bathroom", "bed", "furniture", "cleaning", "security", "mess", "laundry", "door", "window", "fan not working", "dirty room", "hostel food", "roommate", "noise"
    ]
    const plumbingKeywords = [
      "plumbing", "pipe", "leak", "tap", "faucet", "drain", "blockage", "toilet", "flush", "sink", "water supply", "clog", "shower", "geyser", "water leakage", "broken pipe", "no water", "low water pressure", "overflow", "dripping", "sewage", "bathroom leak"
    ]
    const canteenKeywords = [
      "canteen", "food", "dining", "mess food", "cafeteria", "lunch", "dinner", "breakfast", "meal", "snack", "kitchen", "menu", "taste", "hygiene", "dirty plate"
    ]
    const transportKeywords = [
      "transport", "bus", "parking", "shuttle", "vehicle", "driver", "route", "late bus", "bus stop", "no bus", "traffic", "accident", "bike", "car", "auto"
    ]

    // Helper for phrase/keyword matching
    const matches = (keywords: string[]) =>
      keywords.some((kw) => text.includes(kw))

    // Context-aware rules
    if (matches(plumbingKeywords) || text.includes("water leak") || text.includes("pipe burst") || (text.includes("water") && (text.includes("leak") || text.includes("drip") || text.includes("pipe") || text.includes("bathroom")))) {
      category = "Plumbing"
    } else if (matches(electricalKeywords)) {
      category = "Electrical"
    } else if (matches(itKeywords)) {
      category = "IT"
    } else if (matches(hostelKeywords)) {
      category = "Hostel"
    } else if (matches(canteenKeywords)) {
      category = "Canteen"
    } else if (matches(transportKeywords)) {
      category = "Transport"
    } else {
      // Fallback: ask user to select manually
      category = ""
    }
    return { category, priority }
  }

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: inputMessage,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInputMessage("")
    setIsTyping(true)

    // Simulate AI processing
    setTimeout(async () => {
      // Handle greetings and small-talk without classifying as a complaint
      const intent = detectSmallTalkIntent(userMessage.content)
      if (intent === "greeting") {
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "bot",
          content:
            "Hello! I'm here to help you submit a complaint. Please describe the issue and, if possible, mention the location.",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, botResponse])
        setIsTyping(false)
        return
      }
      if (intent === "thanks") {
        const botResponse: Message = {
          id: (Date.now() + 1).toString(),
          type: "bot",
          content: "You're welcome! If you have a complaint to report, just describe it.",
          timestamp: new Date(),
        }
        setMessages((prev) => [...prev, botResponse])
        setIsTyping(false)
        return
      }

      const { category, priority } = classifyComplaint(userMessage.content)

      // If we couldn't confidently classify, answer as a general assistant via chat API
      if (!category) {
        try {
          const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: userMessage.content })
          })
          const data = await res.json()
          const reply = (data && data.reply) || "I'm here to help. Could you please share more about your question?"
          const botResponse: Message = {
            id: (Date.now() + 1).toString(),
            type: "bot",
            content: reply,
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, botResponse])
        } catch (e) {
          const botResponse: Message = {
            id: (Date.now() + 1).toString(),
            type: "bot",
            content: "Sorry, I couldn't fetch a response right now. Please try again.",
            timestamp: new Date(),
          }
          setMessages((prev) => [...prev, botResponse])
        } finally {
          setIsTyping(false)
        }
        return
      }

      setComplaintData((prev) => ({
        ...prev,
        category,
        priority,
        description: userMessage.content,
      }))

      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: "bot",
        content: `I've analyzed your complaint and classified it as "${category}" with "${priority}" priority. Could you please provide the specific location where this issue is occurring? (e.g., "Room 204, Block A" or "Library 2nd floor")`,
        timestamp: new Date(),
        category,
        priority,
      }

      setMessages((prev) => [...prev, botResponse])
      setIsTyping(false)
    }, 600)
  }

  const handleLocationSubmit = (location: string) => {
    setComplaintData((prev) => ({ ...prev, location }))
    setIsReadyToSubmit(true)

    const confirmMessage: Message = {
      id: Date.now().toString(),
      type: "bot",
      content: `Perfect! I have all the information needed:

📍 **Location**: ${location}
🏷️ **Category**: ${complaintData.category}
⚡ **Priority**: ${complaintData.priority}
📝 **Description**: ${complaintData.description}

Your complaint will be automatically assigned to the ${complaintData.category} department. Would you like to submit this complaint?`,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, confirmMessage])
  }

  const submitComplaint = () => {
    // Create the complaint
    const newComplaint = {
      title: complaintData.description.split(" ").slice(0, 6).join(" ") + "...",
      description: complaintData.description,
      category: complaintData.category,
      priority: complaintData.priority as "low" | "medium" | "high",
      status: "pending" as const,
      location: complaintData.location,
      photos: complaintData.photos,
      studentId: currentUser.id,
    }

    addComplaint(newComplaint)
    setIsSubmitted(true)

    const successMessage: Message = {
      id: Date.now().toString(),
      type: "bot",
      content: `✅ **Complaint Submitted Successfully!**

**Complaint ID**: CMP-${Date.now().toString().slice(-6)}
**Status**: Pending Assignment
**Category**: ${complaintData.category} Department

Your complaint has been automatically assigned to an available technician. You'll receive updates on your complaint status. You can track progress from your dashboard.`,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, successMessage])

    // Redirect to dashboard after 3 seconds
    setTimeout(() => {
      router.push("/student/dashboard")
    }, 3000)
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Electrical":
        return "bg-yellow-100 text-yellow-800"
      case "IT":
        return "bg-blue-100 text-blue-800"
      case "Hostel":
        return "bg-green-100 text-green-800"
      case "Canteen":
        return "bg-orange-100 text-orange-800"
      case "Transport":
        return "bg-purple-100 text-purple-800"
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" asChild>
                <Link href="/student/dashboard">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Dashboard
                </Link>
              </Button>
            </div>
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-blue-600 to-purple-600"></div>
              <h1 className="text-xl font-bold text-gray-900">AI Complaint Assistant</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Chat Interface */}
            <div className="lg:col-span-2">
              <Card className="border-0 shadow-xl h-[600px] flex flex-col">
                <CardHeader className="border-b bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-t-lg">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center">
                      <Bot className="h-6 w-6" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">AI Assistant</CardTitle>
                      <CardDescription className="text-blue-100">
                        Smart complaint classification and routing
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>

                {/* Messages */}
                <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.type === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`flex items-start space-x-2 max-w-[80%] ${
                          message.type === "user" ? "flex-row-reverse space-x-reverse" : ""
                        }`}
                      >
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center ${
                            message.type === "user" ? "bg-blue-600" : "bg-gradient-to-r from-purple-500 to-purple-600"
                          }`}
                        >
                          {message.type === "user" ? (
                            <User className="h-4 w-4 text-white" />
                          ) : (
                            <Bot className="h-4 w-4 text-white" />
                          )}
                        </div>
                        <div
                          className={`rounded-lg p-3 ${
                            message.type === "user" ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-900"
                          }`}
                        >
                          <div className="whitespace-pre-wrap">{message.content}</div>
                          {message.category && message.priority && (
                            <div className="flex space-x-2 mt-2">
                              <Badge className={getCategoryColor(message.category)}>{message.category}</Badge>
                              <Badge className={getPriorityColor(message.priority)}>{message.priority}</Badge>
                            </div>
                          )}
                          <div className="text-xs opacity-70 mt-1">{message.timestamp.toLocaleTimeString()}</div>
                        </div>
                      </div>
                    </div>
                  ))}

                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="flex items-center space-x-2">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 flex items-center justify-center">
                          <Bot className="h-4 w-4 text-white" />
                        </div>
                        <div className="bg-gray-100 rounded-lg p-3">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0.1s" }}
                            ></div>
                            <div
                              className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                              style={{ animationDelay: "0.2s" }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </CardContent>

                {/* Input */}
                {!isSubmitted && (
                  <div className="border-t p-4">
                    <div className="flex space-x-2">
                      <Input
                        placeholder="Describe your complaint in detail..."
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                        className="flex-1"
                      />
                      <Button onClick={handleSendMessage} disabled={!inputMessage.trim()}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
                {isReadyToSubmit && !isSubmitted && (
                  <div className="border-t p-4 bg-gradient-to-r from-green-50 to-blue-50">
                    <div className="text-center">
                      <p className="text-sm text-gray-600 mb-3">Your complaint is ready to be submitted</p>
                      <Button
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3"
                        onClick={submitComplaint}
                      >
                        <CheckCircle className="h-5 w-5 mr-2" />
                        Submit Your Complaint
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Quick Actions */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Zap className="h-5 w-5 mr-2 text-yellow-500" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {!complaintData.location && complaintData.category && (
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Specify Location:</label>
                      <div className="space-y-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start bg-transparent"
                          onClick={() => handleLocationSubmit("Library - 2nd Floor")}
                        >
                          <MapPin className="h-4 w-4 mr-2" />
                          Library - 2nd Floor
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start bg-transparent"
                          onClick={() => handleLocationSubmit("Hostel Block A - Room 204")}
                        >
                          <MapPin className="h-4 w-4 mr-2" />
                          Hostel Block A - Room 204
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full justify-start bg-transparent"
                          onClick={() => handleLocationSubmit("Computer Lab - Ground Floor")}
                        >
                          <MapPin className="h-4 w-4 mr-2" />
                          Computer Lab - Ground Floor
                        </Button>
                      </div>
                    </div>
                  )}

                  <PhotoUpload
                    photos={complaintData.photos}
                    onPhotosChange={(photos) => setComplaintData(prev => ({ ...prev, photos }))}
                    maxPhotos={5}
                  />
                </CardContent>
              </Card>

              {/* Complaint Summary */}
              {complaintData.category && (
                <Card className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg">Complaint Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-600">Category</label>
                      <div className="mt-1">
                        <Badge className={getCategoryColor(complaintData.category)}>{complaintData.category}</Badge>
                      </div>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-600">Priority</label>
                      <div className="mt-1">
                        <Badge className={getPriorityColor(complaintData.priority)}>{complaintData.priority}</Badge>
                      </div>
                    </div>

                    {complaintData.location && (
                      <div>
                        <label className="text-sm font-medium text-gray-600">Location</label>
                        <p className="text-sm text-gray-900 mt-1">{complaintData.location}</p>
                      </div>
                    )}

                    <div>
                      <label className="text-sm font-medium text-gray-600">Status</label>
                      <div className="flex items-center mt-1">
                        <Clock className="h-4 w-4 text-yellow-500 mr-1" />
                        <span className="text-sm">Ready to Submit</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Tips */}
              <Card className="border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">💡 Tips for Better Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-gray-600">
                    <p>• Be specific about the problem</p>
                    <p>• Include exact location details</p>
                    <p>• Mention urgency if applicable</p>
                    <p>• Add photos if helpful</p>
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
