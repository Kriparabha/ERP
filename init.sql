-- Database Schema Initialization
-- You can run this script in your PostgreSQL database to set up the necessary tables.

-- Create students table
CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(50) PRIMARY KEY,          -- Unique Student ID (e.g. STU001)
  name VARCHAR(100) NOT NULL,          -- Full Name
  email VARCHAR(100) UNIQUE NOT NULL,  -- Unique Email Address
  contact_number VARCHAR(20) NOT NULL, -- Contact Number (also acts as default login password)
  address TEXT NOT NULL,               -- Physical Address
  program VARCHAR(100) NOT NULL,       -- Enrolled Program (e.g. Computer Science)
  photo_url TEXT,                      -- Local file path to the uploaded profile picture
  password_hash TEXT NOT NULL,         -- Hashed password for student login
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create grade_sheets table
CREATE TABLE IF NOT EXISTS grade_sheets (
  id VARCHAR(50) PRIMARY KEY,
  student_id VARCHAR(50) NOT NULL,
  student_name VARCHAR(100) NOT NULL,
  roll_no VARCHAR(50) NOT NULL,
  registration_no VARCHAR(50) NOT NULL,
  college_school VARCHAR(150) NOT NULL,
  program_name VARCHAR(150) NOT NULL,
  session_batch VARCHAR(100),
  examination_title VARCHAR(200) NOT NULL,
  academic_year VARCHAR(50) NOT NULL,
  issue_date VARCHAR(50) NOT NULL,
  cgpa NUMERIC(4, 2) NOT NULL,
  result_status VARCHAR(100) NOT NULL,
  total_credits INT NOT NULL,
  total_credit_points NUMERIC(8, 2) NOT NULL,
  semesters_json TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
