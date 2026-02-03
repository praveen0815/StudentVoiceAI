"use client"

import { create } from "zustand"
import { persist } from "zustand/middleware"

interface Student {
  id: string
  firstName: string
  lastName: string
  email: string
  studentId: string
  department: string
  year: string
  phone: string
  profileImage?: string
  joinDate: string
}

interface Technician {
  id: string
  firstName: string
  lastName: string
  email: string
  employeeId: string
  department: string
  specialization: string
  experience: string
  phone: string
  profileImage?: string
  joinDate: string
  currentWorkload: number
  rating: number
  totalTasks: number
  completedTasks: number
  isAvailable: boolean
}

interface Notification {
  id: string
  userId: string
  userType: "student" | "technician"
  message: string
  timestamp: string
  read: boolean
  link?: string
}

interface Complaint {
  id: string
  title: string
  description: string
  category: string
  priority: "low" | "medium" | "high"
  status: "pending" | "assigned" | "in-progress" | "resolved"
  location: string
  studentId: string
  technicianId?: string
  assignedAt?: string
  resolvedAt?: string
  photos?: string[]
  createdAt: string
  updatedAt: string
  rating?: number // New: rating given by student
}

interface AppState {
  currentUser: (Student | Technician) | null
  userType: "student" | "technician" | null
  students: Student[]
  technicians: Technician[]
  complaints: Complaint[]
  notifications: Notification[]
  deletedResolvedComplaints: Complaint[] // Track full snapshots of deleted resolved complaints

  // Actions
  setCurrentUser: (user: Student | Technician, type: "student" | "technician") => void
  addStudent: (student: Student) => void
  addTechnician: (technician: Technician) => void
  updateStudent: (id: string, updates: Partial<Student>) => void
  updateTechnician: (id: string, updates: Partial<Technician>) => void
  addComplaint: (complaint: Omit<Complaint, "id" | "createdAt" | "updatedAt">) => void
  updateComplaint: (id: string, updates: Partial<Complaint>) => void
  deleteComplaint: (id: string) => void
  assignComplaintToTechnician: (complaintId: string) => void
  assignComplaintToSpecificTechnician: (complaintId: string, technicianId: string) => void
  logout: () => void
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "read">) => void
  markNotificationRead: (id: string) => void
  rateTechnician: (complaintId: string, rating: number) => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      userType: null,
      students: [],
      technicians: [],
      complaints: [],
      notifications: [],
      deletedResolvedComplaints: [],

      setCurrentUser: (user, type) => {
        set({ currentUser: user, userType: type })
      },

      addStudent: (student) => {
        set((state) => ({
          students: [...state.students, student],
        }))
      },

      addTechnician: (technician) => {
        // Ensure all numeric fields start at zero
        const technicianWithDefaults = {
          ...technician,
          currentWorkload: 0,
          rating: 0,
          totalTasks: 0,
          completedTasks: 0,
          isAvailable: true,
        }

        set((state) => ({
          technicians: [...state.technicians, technicianWithDefaults],
        }))
      },

      updateStudent: (id, updates) => {
        set((state) => ({
          students: state.students.map((student) => (student.id === id ? { ...student, ...updates } : student)),
          currentUser:
            state.currentUser?.id === id && state.userType === "student"
              ? { ...state.currentUser, ...updates }
              : state.currentUser,
        }))
      },

      updateTechnician: (id, updates) => {
        set((state) => ({
          technicians: state.technicians.map((technician) =>
            technician.id === id ? { ...technician, ...updates } : technician,
          ),
          currentUser:
            state.currentUser?.id === id && state.userType === "technician"
              ? { ...state.currentUser, ...updates }
              : state.currentUser,
        }))
      },

      addComplaint: (complaintData) => {
        const complaint: Complaint = {
          ...complaintData,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        set((state) => ({
          complaints: [...state.complaints, complaint],
        }))

        // Notify all technicians in the department
        const technicians = get().technicians.filter(
          (t) => t.department === complaint.category
        )
        technicians.forEach((tech) => {
          get().addNotification({
            userId: tech.id,
            userType: "technician",
            message: `New complaint in your department: ${complaint.title}`,
            link: `/technician/tasks`,
          })
        })

        // Keep complaint available for all department technicians
        get().assignComplaintToTechnician(complaint.id)
      },

      updateComplaint: (id, updates) => {
        set((state) => ({
          complaints: state.complaints.map((complaint) =>
            complaint.id === id ? { ...complaint, ...updates, updatedAt: new Date().toISOString() } : complaint,
          ),
        }))
        // Notification triggers
        if (updates.technicianId) {
          // Assigned: notify student
          const complaint = get().complaints.find((c) => c.id === id)
          if (complaint) {
            get().addNotification({
              userId: complaint.studentId,
              userType: "student",
              message: `Your complaint has been assigned to a technician.`,
              link: `/student/complaints`,
            })
          }
        }
        if (updates.status === "resolved") {
          // Completed: notify student and prompt for rating
          const complaint = get().complaints.find((c) => c.id === id)
          if (complaint) {
            get().addNotification({
              userId: complaint.studentId,
              userType: "student",
              message: `Your complaint has been marked as completed. Please rate your technician!`,
              link: `/student/complaints`,
            })
          }
        }
      },

      deleteComplaint: (id) => {
        set((state) => {
          const complaint = state.complaints.find((c) => c.id === id)
          const isResolved = complaint?.status === "resolved"

          const remaining = state.complaints.filter((c) => c.id !== id)
          return {
            complaints: remaining,
            deletedResolvedComplaints: isResolved && complaint
              ? [...state.deletedResolvedComplaints, complaint]
              : state.deletedResolvedComplaints,
          }
        })
      },

      assignComplaintToTechnician: (complaintId) => {
        const state = get()
        const complaint = state.complaints.find((c) => c.id === complaintId)
        if (!complaint) return

        // Don't auto-assign - keep complaint available for all department technicians
        // Just update the complaint status to pending so it's visible to department technicians
        get().updateComplaint(complaintId, {
          status: "pending",
        })
      },

      assignComplaintToSpecificTechnician: (complaintId: string, technicianId: string) => {
        const state = get()
        const technician = state.technicians.find((t) => t.id === technicianId)
        if (!technician) return

        // Update complaint with assignment
        get().updateComplaint(complaintId, {
          technicianId: technicianId,
          status: "assigned",
          assignedAt: new Date().toISOString(),
        })

        // Update technician workload
        get().updateTechnician(technicianId, {
          currentWorkload: technician.currentWorkload + 1,
          totalTasks: technician.totalTasks + 1,
        })
      },

      addNotification: (notification) => {
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: Date.now().toString(),
              timestamp: new Date().toISOString(),
              read: false,
            },
            ...state.notifications,
          ],
        }))
      },

      markNotificationRead: (id) => {
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        }))
      },

      rateTechnician: (complaintId: string, rating: number) => {
        set((state) => ({
          complaints: state.complaints.map((complaint) =>
            complaint.id === complaintId ? { ...complaint, rating } : complaint
          ),
        }))
        // Update technician's average rating
        const complaint = get().complaints.find((c) => c.id === complaintId)
        if (complaint && complaint.technicianId) {
          const allRatings = get().complaints.filter(
            (c) => c.technicianId === complaint.technicianId && typeof c.rating === "number"
          ).map((c) => c.rating as number)
          const avgRating =
            allRatings.length > 0
              ? allRatings.reduce((a, b) => a + b, 0) / allRatings.length
              : 0
          get().updateTechnician(complaint.technicianId, { rating: avgRating })
          // Notify technician
          get().addNotification({
            userId: complaint.technicianId,
            userType: "technician",
            message: `You received a new rating: ${rating} stars`,
            link: `/technician/tasks`,
          })
        }
      },

      logout: () => {
        set({ currentUser: null, userType: null })
      },
    }),
    {
      name: "campus-resolve-storage",
    },
  ),
)
