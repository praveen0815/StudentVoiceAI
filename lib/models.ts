import mongoose, { Schema, Document } from 'mongoose'

// User Interface
export interface IUser extends Document {
  _id: string
  email: string
  passwordHash: string
  firstName: string
  lastName: string
  phone?: string
  userType: 'student' | 'technician'
  createdAt: Date
  updatedAt: Date
}

// User Schema
const UserSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  phone: { type: String },
  userType: { type: String, enum: ['student', 'technician'], required: true },
}, {
  timestamps: true
})

// Student Interface
export interface IStudent extends Document {
  _id: string
  userId: string
  studentId: string
  department?: string
  academicYear?: string
  user: IUser
}

// Student Schema
const StudentSchema = new Schema<IStudent>({
  userId: { type: String, required: true, ref: 'User' },
  studentId: { type: String, required: true, unique: true },
  department: { type: String },
  academicYear: { type: String },
})

// Technician Interface
export interface ITechnician extends Document {
  _id: string
  userId: string
  employeeId: string
  department: string
  specialization?: string
  experienceYears?: number
  currentWorkload: number
  rating: number
  isAvailable: boolean
  user: IUser
}

// Technician Schema
const TechnicianSchema = new Schema<ITechnician>({
  userId: { type: String, required: true, ref: 'User' },
  employeeId: { type: String, required: true, unique: true },
  department: { type: String, required: true },
  specialization: { type: String },
  experienceYears: { type: Number },
  currentWorkload: { type: Number, default: 0 },
  rating: { type: Number, default: 0 },
  isAvailable: { type: Boolean, default: true },
})

// Complaint Interface
export interface IComplaint extends Document {
  _id: string
  title: string
  description: string
  category: string
  priority: 'low' | 'medium' | 'high'
  status: 'pending' | 'assigned' | 'in-progress' | 'resolved' | 'closed'
  location: string
  studentId: string
  technicianId?: string
  assignedAt?: Date
  resolvedAt?: Date
  createdAt: Date
  updatedAt: Date
  student: IStudent
  technician?: ITechnician
}

// Complaint Schema
const ComplaintSchema = new Schema<IComplaint>({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high'], required: true },
  status: { type: String, enum: ['pending', 'assigned', 'in-progress', 'resolved', 'closed'], default: 'pending' },
  location: { type: String, required: true },
  studentId: { type: String, required: true, ref: 'Student' },
  technicianId: { type: String, ref: 'Technician' },
  assignedAt: { type: Date },
  resolvedAt: { type: Date },
}, {
  timestamps: true
})

// Complaint Update Interface
export interface IComplaintUpdate extends Document {
  _id: string
  complaintId: string
  userId: string
  message: string
  updateType: 'comment' | 'status_change' | 'assignment'
  createdAt: Date
  complaint: IComplaint
  user: IUser
}

// Complaint Update Schema
const ComplaintUpdateSchema = new Schema<IComplaintUpdate>({
  complaintId: { type: String, required: true, ref: 'Complaint' },
  userId: { type: String, required: true, ref: 'User' },
  message: { type: String, required: true },
  updateType: { type: String, enum: ['comment', 'status_change', 'assignment'], required: true },
}, {
  timestamps: true
})

// Category Interface
export interface ICategory extends Document {
  _id: string
  name: string
  description?: string
  keywords: string[]
  department: string
  createdAt: Date
}

// Category Schema
const CategorySchema = new Schema<ICategory>({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  keywords: [{ type: String }],
  department: { type: String, required: true },
}, {
  timestamps: true
})

// Create and export models
export const User = mongoose.models.User || mongoose.model<IUser>('User', UserSchema)
export const Student = mongoose.models.Student || mongoose.model<IStudent>('Student', StudentSchema)
export const Technician = mongoose.models.Technician || mongoose.model<ITechnician>('Technician', TechnicianSchema)
export const Complaint = mongoose.models.Complaint || mongoose.model<IComplaint>('Complaint', ComplaintSchema)
export const ComplaintUpdate = mongoose.models.ComplaintUpdate || mongoose.model<IComplaintUpdate>('ComplaintUpdate', ComplaintUpdateSchema)
export const Category = mongoose.models.Category || mongoose.model<ICategory>('Category', CategorySchema)






