import { type NextRequest, NextResponse } from "next/server"
import connectDB from "@/lib/mongodb"
import { Complaint, Category } from "@/lib/models"

export async function GET() {
  try {
    await connectDB()
    
    const complaints = await Complaint.find()
      .populate('studentId', 'studentId department academicYear')
      .populate('technicianId', 'employeeId department specialization')
      .sort({ createdAt: -1 })
    
    return NextResponse.json({ complaints })
  } catch (error) {
    console.error('Error fetching complaints:', error)
    return NextResponse.json({ error: 'Failed to fetch complaints' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB()
    const body = await request.json()

    // AI Classification Logic (enhanced)
    const classifyComplaint = async (description: string) => {
      const text = description.toLowerCase()
      
      // Get categories from database for better classification
      const categories = await Category.find()
      
      let bestMatch = { category: "General", priority: "medium", confidence: 0 }
      
      for (const cat of categories) {
        let matchCount = 0
        for (const keyword of cat.keywords) {
          if (text.includes(keyword.toLowerCase())) {
            matchCount++
          }
        }
        
        const confidence = matchCount / cat.keywords.length
        if (confidence > bestMatch.confidence) {
          bestMatch = {
            category: cat.name,
            priority: confidence > 0.5 ? "high" : "medium",
            confidence
          }
        }
      }
      
      // Override priority based on urgency keywords
      if (text.includes("urgent") || text.includes("broken") || text.includes("not working") || text.includes("emergency")) {
        bestMatch.priority = "high"
      } else if (text.includes("slow") || text.includes("minor") || text.includes("suggestion")) {
        bestMatch.priority = "low"
      }
      
      return bestMatch
    }

    const { category, priority } = await classifyComplaint(body.description)

    const newComplaint = new Complaint({
      title: body.title,
      description: body.description,
      category,
      priority,
      status: "pending",
      location: body.location,
      studentId: body.studentId,
    })

    await newComplaint.save()

    // Populate the response with related data
    await newComplaint.populate('studentId', 'studentId department academicYear')

    return NextResponse.json({
      success: true,
      complaint: newComplaint,
      message: "Complaint submitted successfully",
    })
  } catch (error) {
    console.error('Error creating complaint:', error)
    return NextResponse.json({ success: false, message: "Failed to submit complaint" }, { status: 500 })
  }
}
