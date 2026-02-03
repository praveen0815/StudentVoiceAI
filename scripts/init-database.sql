-- Create database schema for College Complaint System

-- Users table (for both students and technicians)
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    user_type ENUM('student', 'technician') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Students table
CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) UNIQUE NOT NULL,
    department VARCHAR(100),
    academic_year VARCHAR(10),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Technicians table
CREATE TABLE IF NOT EXISTS technicians (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    employee_id VARCHAR(50) UNIQUE NOT NULL,
    department VARCHAR(100) NOT NULL,
    specialization VARCHAR(200),
    experience_years INT,
    current_workload INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    is_available BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Complaints table
CREATE TABLE IF NOT EXISTS complaints (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    priority ENUM('low', 'medium', 'high') NOT NULL,
    status ENUM('pending', 'assigned', 'in-progress', 'resolved', 'closed') DEFAULT 'pending',
    location VARCHAR(255) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    technician_id VARCHAR(50),
    assigned_at TIMESTAMP NULL,
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES students(id),
    FOREIGN KEY (technician_id) REFERENCES technicians(id)
);

-- Complaint updates/comments table
CREATE TABLE IF NOT EXISTS complaint_updates (
    id VARCHAR(50) PRIMARY KEY,
    complaint_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    message TEXT NOT NULL,
    update_type ENUM('comment', 'status_change', 'assignment') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (complaint_id) REFERENCES complaints(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Categories table for AI classification
CREATE TABLE IF NOT EXISTS categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    keywords TEXT, -- JSON array of keywords for AI classification
    department VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default categories
INSERT INTO categories (id, name, description, keywords, department) VALUES
('CAT001', 'Electrical', 'Electrical systems and appliances', '["electrical", "power", "ac", "fan", "light", "socket", "wiring", "heater"]', 'Electrical'),
('CAT002', 'IT', 'Information Technology and Network', '["wifi", "internet", "computer", "network", "server", "software", "printer", "projector"]', 'IT'),
('CAT003', 'Hostel', 'Hostel facilities and maintenance', '["hostel", "room", "water", "bathroom", "bed", "furniture", "cleaning", "security"]', 'Hostel'),
('CAT004', 'Canteen', 'Canteen and food services', '["canteen", "food", "dining", "kitchen", "hygiene", "menu", "service"]', 'Canteen'),
('CAT005', 'Transport', 'Transportation services', '["transport", "bus", "parking", "vehicle", "route", "schedule"]', 'Transport'),
('CAT006', 'General', 'General maintenance and other issues', '["maintenance", "repair", "cleaning", "security", "other"]', 'General'),
('CAT004', 'Plumbing', 'Plumbing and water supply issues', '["plumbing", "pipe", "leak", "tap", "faucet", "drain", "blockage", "toilet", "flush", "sink", "water supply", "clog", "shower", "geyser"]', 'Plumbing');
