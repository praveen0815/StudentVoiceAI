import connectDB from '../lib/mongodb'
import { User, Student, Technician, Category, Complaint, ComplaintUpdate } from '../lib/models'
import bcrypt from 'bcryptjs'

async function seedDatabase() {
  try {
    await connectDB()
    console.log('Connected to MongoDB')

    // Clear existing data
    await User.deleteMany({})
    await Student.deleteMany({})
    await Technician.deleteMany({})
    await Category.deleteMany({})
    await Complaint.deleteMany({})
    await ComplaintUpdate.deleteMany({})

    console.log('Cleared existing data')

    // Create categories
    const categories = [
      {
        name: 'Electrical',
        description: 'Electrical systems and appliances',
        keywords: ['electrical', 'power', 'ac', 'fan', 'light', 'socket', 'wiring', 'heater', 'electricity'],
        department: 'Electrical'
      },
      {
        name: 'IT',
        description: 'Information Technology and Network',
        keywords: ['wifi', 'internet', 'computer', 'network', 'server', 'software', 'printer', 'projector', 'laptop'],
        department: 'IT'
      },
      {
        name: 'Hostel',
        description: 'Hostel facilities and maintenance',
        keywords: ['hostel', 'room', 'water', 'bathroom', 'bed', 'furniture', 'cleaning', 'security', 'dormitory'],
        department: 'Hostel'
      },
      {
        name: 'Plumbing',
        description: 'Plumbing and water supply issues',
        keywords: ['plumbing', 'pipe', 'leak', 'tap', 'faucet', 'drain', 'blockage', 'toilet', 'flush', 'sink', 'water supply', 'clog', 'shower', 'geyser'],
        department: 'Plumbing'
      },
      {
        name: 'Canteen',
        description: 'Canteen and food services',
        keywords: ['canteen', 'food', 'dining', 'kitchen', 'hygiene', 'menu', 'service', 'cafeteria'],
        department: 'Canteen'
      },
      {
        name: 'Transport',
        description: 'Transportation services',
        keywords: ['transport', 'bus', 'parking', 'vehicle', 'route', 'schedule', 'shuttle'],
        department: 'Transport'
      },
      {
        name: 'General',
        description: 'General maintenance and other issues',
        keywords: ['maintenance', 'repair', 'cleaning', 'security', 'other', 'general'],
        department: 'General'
      }
    ]

    const createdCategories = await Category.insertMany(categories)
    console.log('Created categories')

    // Create users
    const hashedPassword = await bcrypt.hash('password123', 10)
    
    const users = [
      {
        email: 'john.doe@college.edu',
        passwordHash: hashedPassword,
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890',
        userType: 'student'
      },
      {
        email: 'jane.smith@college.edu',
        passwordHash: hashedPassword,
        firstName: 'Jane',
        lastName: 'Smith',
        phone: '+1234567891',
        userType: 'student'
      },
      {
        email: 'alex.thompson@college.edu',
        passwordHash: hashedPassword,
        firstName: 'Alex',
        lastName: 'Thompson',
        phone: '+1234567892',
        userType: 'technician'
      },
      {
        email: 'sarah.wilson@college.edu',
        passwordHash: hashedPassword,
        firstName: 'Sarah',
        lastName: 'Wilson',
        phone: '+1234567893',
        userType: 'technician'
      },
      {
        email: 'mike.johnson@college.edu',
        passwordHash: hashedPassword,
        firstName: 'Mike',
        lastName: 'Johnson',
        phone: '+1234567894',
        userType: 'technician'
      }
    ]

    const createdUsers = await User.insertMany(users)
    console.log('Created users')

    // Create students
    const students = [
      {
        userId: createdUsers[0]._id,
        studentId: 'STU2024001',
        department: 'Computer Science',
        academicYear: '3'
      },
      {
        userId: createdUsers[1]._id,
        studentId: 'STU2024002',
        department: 'Electrical Engineering',
        academicYear: '2'
      }
    ]

    const createdStudents = await Student.insertMany(students)
    console.log('Created students')

    // Create technicians
    const technicians = [
      {
        userId: createdUsers[2]._id,
        employeeId: 'EMP2024001',
        department: 'Electrical',
        specialization: 'HVAC Systems',
        experienceYears: 5,
        currentWorkload: 2,
        rating: 4.8,
        isAvailable: true
      },
      {
        userId: createdUsers[3]._id,
        employeeId: 'EMP2024002',
        department: 'IT',
        specialization: 'Network Infrastructure',
        experienceYears: 7,
        currentWorkload: 1,
        rating: 4.9,
        isAvailable: true
      },
      {
        userId: createdUsers[4]._id,
        employeeId: 'EMP2024003',
        department: 'Hostel',
        specialization: 'Plumbing & Maintenance',
        experienceYears: 4,
        currentWorkload: 3,
        rating: 4.7,
        isAvailable: true
      }
    ]

    const createdTechnicians = await Technician.insertMany(technicians)
    console.log('Created technicians')

    // Create sample complaints
    const complaints = [
      {
        title: 'Broken AC in Room 204',
        description: 'Air conditioning unit not working properly, making loud noises and not cooling effectively',
        category: 'Electrical',
        priority: 'high',
        status: 'assigned',
        location: 'Hostel Block A - Room 204',
        studentId: createdStudents[0]._id,
        technicianId: createdTechnicians[0]._id,
        assignedAt: new Date(),
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) // 2 days ago
      },
      {
        title: 'WiFi Connection Issues',
        description: 'Intermittent WiFi connectivity in library, connection drops frequently',
        category: 'IT',
        priority: 'medium',
        status: 'resolved',
        location: 'Library - 2nd Floor',
        studentId: createdStudents[1]._id,
        technicianId: createdTechnicians[1]._id,
        assignedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
        resolvedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000) // 4 days ago
      },
      {
        title: 'Water Heater Not Working',
        description: 'No hot water in hostel bathroom, heater seems to be malfunctioning',
        category: 'Plumbing',
        priority: 'high',
        status: 'pending',
        location: 'Hostel Block B - 2nd Floor',
        studentId: createdStudents[0]._id,
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // 1 day ago
      }
    ]

    const createdComplaints = await Complaint.insertMany(complaints)
    console.log('Created complaints')

    // Create complaint updates
    const complaintUpdates = [
      {
        complaintId: createdComplaints[0]._id,
        userId: createdTechnicians[0].userId,
        message: 'Task assigned to technician',
        updateType: 'assignment'
      },
      {
        complaintId: createdComplaints[1]._id,
        userId: createdTechnicians[1].userId,
        message: 'WiFi router replaced successfully',
        updateType: 'status_change'
      },
      {
        complaintId: createdComplaints[1]._id,
        userId: createdStudents[1].userId,
        message: 'Thank you for the quick resolution!',
        updateType: 'comment'
      }
    ]

    await ComplaintUpdate.insertMany(complaintUpdates)
    console.log('Created complaint updates')

    console.log('Database seeded successfully!')
    console.log('\nSample login credentials:')
    console.log('Students:')
    console.log('- john.doe@college.edu / password123')
    console.log('- jane.smith@college.edu / password123')
    console.log('\nTechnicians:')
    console.log('- alex.thompson@college.edu / password123')
    console.log('- sarah.wilson@college.edu / password123')
    console.log('- mike.johnson@college.edu / password123')

  } catch (error) {
    console.error('Error seeding database:', error)
  } finally {
    process.exit(0)
  }
}

seedDatabase()
