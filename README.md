# Campus Management System (CMS)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-%3E%3D4.0-brightgreen)](https://www.mongodb.com/)

A comprehensive web-based Campus Management System built with the MERN stack (MongoDB, Express.js, React.js, Node.js). It streamlines academic and administrative operations including student/staff management, attendance tracking, leave requests, complaint handling, and a central notice board.

## 📋 Table of Contents
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Project Structure](#project-structure)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [License](#license)

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication
- Role-based access control (Admin, Staff, Faculty, Student)
- Password hashing with bcrypt
- Secure login and session management

### 👨‍🎓 Student Management
- Add, edit, delete student records
- Assign students to departments
- Track year/semester
- View attendance history

### 👩‍🏫 Staff Management
- Manage staff profiles (Staff, Faculty, HOD)
- Assign departments
- Role-based permissions

### 🏫 Department Management
- Create/delete departments
- Department codes and descriptions
- View department statistics

### 📚 Course Management
- Add courses to departments
- Course codes and credits
- Course-wise attendance tracking

### 📅 Attendance Management
- Mark daily attendance (Present, Absent, Late, Excused)
- Auto-mark attendance from approved leaves
- Attendance percentage calculation
- Weekly attendance trends
- Student attendance reports

### 🌴 Leave Management
- Students can apply for leave
- Staff/Admin approval workflow
- Date range selection
- Auto-update attendance on approval
- Leave history tracking

### ⚠️ Complaint Management
- Submit complaints with categories (Academic, Administrative, Facility, etc.)
- Priority levels (Low, Medium, High, Urgent)
- Status tracking (Pending, In Progress, Resolved)
- Admin/Staff resolution with remarks
- Complaint analytics

### 📢 Notice Board
- Admin/Staff can post notices
- Categories: General, Academic, Exam, Event, Holiday, Urgent, Important
- Priority levels
- Target audience (All, Students, Staff, Faculty)
- Expiry dates and important pinning
- View counts and recent notices feed

### 📊 Dashboard & Analytics
- Real-time statistics (students, staff, departments, courses, leaves, complaints, notices)
- Weekly attendance trend chart
- Department distribution pie chart
- Recent activities feed
- Quick action buttons

## 🛠️ Tech Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| Frontend       | HTML5, CSS3, Bootstrap 5, JavaScript, Chart.js, Font Awesome |
| Backend        | Node.js, Express.js                 |
| Database       | MongoDB, Mongoose ODM               |
| Authentication | JSON Web Tokens (JWT), bcrypt       |
| Development    | Nodemon, Postman                    |
| Version Control| Git                                 |

## 📦 Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4 or higher) – local or cloud (MongoDB Atlas)
- npm or yarn package manager

## 🔧 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/campus-management-system.git
   cd campus-management-system
   ```

2. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies** (if any – the frontend uses vanilla JS, so only static files)
   ```bash
   cd ../client
   # No additional npm install needed
   ```

4. **Set up environment variables** (see next section)

5. **Start MongoDB** (local installation or use MongoDB Atlas)

6. **Seed admin user** (optional – create a default admin)
   ```bash
   cd server
   node seed.js   # if you have a seed script
   ```

## 🌐 Environment Variables

Create a `.env` file in the `server` directory with the following variables:

```env
# Server Configuration
PORT=8000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/cms

# JWT Secret
JWT_SECRET=your-super-secret-key-change-this-in-production
```

> **Note:** Replace `your-super-secret-key-change-this-in-production` with a strong, unique secret.

## 🚀 Running the Application

1. **Start the backend server**
   ```bash
   cd server
   npm start
   ```
   For development with auto-restart:
   ```bash
   npm run dev
   ```

2. **Access the frontend**
   - Open the `client` folder and serve the static files via a web server (e.g., using Live Server extension in VS Code).
   - Or place the `client` folder under a web server like Apache or Nginx.

3. **Login**
   - Default admin credentials (if seeded): `admin@campus.com` / `admin123`
   - Only Admin and Staff roles are allowed to access the admin panel.

## 📡 API Documentation

The REST API is organized by module. All endpoints (except login) require a Bearer token in the `Authorization` header.

### Authentication
- `POST /api/auth/login` – Login
- `GET /api/auth/profile` – Get current user
- `POST /api/auth/change-password` – Change password
- `POST /api/auth/register` – Register new staff/faculty (Admin only)
- `GET /api/auth/users` – Get all users (Admin only)

### Students
- `GET /api/students` – List all students
- `POST /api/students` – Add student
- `PUT /api/students/:id` – Update student
- `DELETE /api/students/:id` – Delete student

### Staff
- `GET /api/staff` – List all staff
- `POST /api/staff` – Add staff
- `PUT /api/staff/:id` – Update staff
- `DELETE /api/staff/:id` – Delete staff

### Departments
- `GET /api/departments` – List all departments
- `POST /api/departments` – Add department
- `PUT /api/departments/:id` – Update department
- `DELETE /api/departments/:id` – Delete department

### Courses
- `GET /api/departments/course` – List all courses
- `POST /api/departments/course` – Add course
- `PUT /api/departments/course/:id` – Update course
- `DELETE /api/departments/course/:id` – Delete course

### Attendance
- `POST /api/attendance` – Mark attendance
- `GET /api/attendance/course/:courseId` – Get course attendance for a date
- `GET /api/attendance/student/:studentId` – Get student attendance
- `POST /api/attendance/auto-mark` – Auto-mark from leaves

### Leaves
- `POST /api/leaves` – Apply for leave
- `GET /api/leaves` – List all leaves
- `PUT /api/leaves/:id` – Update leave status
- `DELETE /api/leaves/:id` – Delete leave

### Complaints
- `POST /api/complaints` – Submit complaint
- `GET /api/complaints` – List all complaints
- `PUT /api/complaints/:id` – Update complaint status
- `POST /api/complaints/:id/remark` – Add remark

### Notices
- `GET /api/notices` – List notices (with filters)
- `POST /api/notices` – Create notice
- `GET /api/notices/:id` – Get notice by ID
- `PUT /api/notices/:id` – Update notice
- `DELETE /api/notices/:id` – Delete notice

For full request/response details, see the `server/routes/` directory.

## 📁 Project Structure

```
campus-management-system/
├── server/
│   ├── models/          # MongoDB models
│   ├── controllers/     # Business logic
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth & role checks
│   ├── app.js           # Express app setup
│   └── package.json
├── client/
│   ├── admin/           # Admin dashboard pages
│   │   ├── dashboard.html
│   │   ├── students.html
│   │   ├── staff.html
│   │   ├── departments.html
│   │   ├── attendance.html
│   │   ├── leaves.html
│   │   ├── complaints.html
│   │   ├── notices.html
│   │   ├── users.html
│   │   └── login.html
│   └── components/      # Reusable components (e.g., sidebar.js)
└── README.md
```

## 📸 Screenshots

*(Add screenshots of your application here)*

| Login Page | Dashboard |
|------------|-----------|
| ![Login](https://via.placeholder.com/400x250?text=Login+Page) | ![Dashboard](https://via.placeholder.com/400x250?text=Dashboard) |

| Student Management | Attendance Marking |
|--------------------|-------------------|
| ![Students](https://via.placeholder.com/400x250?text=Student+Management) | ![Attendance](https://via.placeholder.com/400x250?text=Attendance) |

| Notice Board | Reports |
|--------------|---------|
| ![Notices](https://via.placeholder.com/400x250?text=Notice+Board) | ![Reports](https://via.placeholder.com/400x250?text=Reports) |

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Please ensure your code adheres to the existing style and includes appropriate tests.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgements

- [Bootstrap](https://getbootstrap.com/) for the UI framework
- [Chart.js](https://www.chartjs.org/) for data visualization
- [Font Awesome](https://fontawesome.com/) for icons
- [MongoDB](https://www.mongodb.com/) for the database
- [Express.js](https://expressjs.com/) for the web framework
- [Node.js](https://nodejs.org/) for the runtime

