-- Seed data for testing

-- Insert sample users
INSERT INTO users (id, email, password_hash, first_name, last_name, phone, user_type) VALUES
('USER001', 'john.doe@college.edu', '$2b$10$hash1', 'John', 'Doe', '+1234567890', 'student'),
('USER002', 'jane.smith@college.edu', '$2b$10$hash2', 'Jane', 'Smith', '+1234567891', 'student'),
('USER003', 'alex.thompson@college.edu', '$2b$10$hash3', 'Alex', 'Thompson', '+1234567892', 'technician'),
('USER004', 'sarah.wilson@college.edu', '$2b$10$hash4', 'Sarah', 'Wilson', '+1234567893', 'technician'),
('USER005', 'mike.johnson@college.edu', '$2b$10$hash5', 'Mike', 'Johnson', '+1234567894', 'technician');

-- Insert sample students
INSERT INTO students (id, user_id, student_id, department, academic_year) VALUES
('STU001', 'USER001', 'STU2024001', 'Computer Science', '3'),
('STU002', 'USER002', 'STU2024002', 'Electrical Engineering', '2');

-- Insert sample technicians
INSERT INTO technicians (id, user_id, employee_id, department, specialization, experience_years, current_workload, rating) VALUES
('TECH001', 'USER003', 'EMP2024001', 'Electrical', 'HVAC Systems', 5, 2, 4.8),
('TECH002', 'USER004', 'EMP2024002', 'IT', 'Network Infrastructure', 7, 1, 4.9),
('TECH003', 'USER005', 'EMP2024003', 'Hostel', 'Plumbing & Maintenance', 4, 3, 4.7);

-- Insert sample complaints
INSERT INTO complaints (id, title, description, category, priority, status, location, student_id, technician_id, assigned_at) VALUES
('CMP001', 'Broken AC in Room 204', 'Air conditioning unit not working properly, making loud noises', 'Electrical', 'high', 'assigned', 'Hostel Block A - Room 204', 'STU001', 'TECH001', NOW()),
('CMP002', 'WiFi Connection Issues', 'Intermittent WiFi connectivity in library', 'IT', 'medium', 'resolved', 'Library - 2nd Floor', 'STU002', 'TECH002', DATE_SUB(NOW(), INTERVAL 2 DAY)),
('CMP003', 'Water Heater Not Working', 'No hot water in hostel bathroom', 'Electrical', 'high', 'pending', 'Hostel Block B - 2nd Floor', 'STU001', NULL, NULL);

-- Insert sample complaint updates
INSERT INTO complaint_updates (id, complaint_id, user_id, message, update_type) VALUES
('UPD001', 'CMP001', 'USER003', 'Task assigned to technician', 'assignment'),
('UPD002', 'CMP002', 'USER004', 'WiFi router replaced successfully', 'status_change'),
('UPD003', 'CMP002', 'USER002', 'Thank you for the quick resolution!', 'comment');
