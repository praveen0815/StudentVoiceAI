import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import { Technician } from "@/lib/models"

export async function GET() {
  try {
    await connectDB()
    
    const technicians = await Technician.find()
      .populate('userId', 'firstName lastName email phone')
      .sort({ currentWorkload: 1, rating: -1 })
    
    return NextResponse.json({ technicians })
  } catch (error) {
    console.error('Error fetching technicians:', error)
    return NextResponse.json({ error: 'Failed to fetch technicians' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const body = await request.json()
    const { category } = body

    // Auto-assign technician based on category and workload
    const availableTechnicians = await Technician.find({
      department: category,
      isAvailable: true
    }).populate('userId', 'firstName lastName')

    if (availableTechnicians.length === 0) {
      return NextResponse.json({ success: false, message: "No available technicians" }, { status: 404 })
    }

    // Assign to technician with lowest workload
    const assignedTechnician = availableTechnicians.reduce((prev, current) =>
      prev.currentWorkload < current.currentWorkload ? prev : current,
    )

    // Update workload
    assignedTechnician.currentWorkload += 1
    await assignedTechnician.save()

    return NextResponse.json({
      success: true,
      assignedTechnician,
      message: `Task assigned to ${assignedTechnician.userId.firstName} ${assignedTechnician.userId.lastName}`,
    })
  } catch (error) {
    console.error('Error assigning technician:', error)
    return NextResponse.json({ success: false, message: "Failed to assign technician" }, { status: 500 })
  }
}
