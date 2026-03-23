const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/students", require("./routes/studentRoutes"));
app.use("/api/attendance", require("./routes/attendanceRoutes"));
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/complaints", require("./routes/complaintRoutes"));
app.use("/api/leaves", require("./routes/leaveRoutes"));
app.use("/api/departments", require("./routes/departmentRoutes"));
app.use('/api/notices', require('./routes/noticeRoutes'));

app.get("/", (req, res) => {
  res.send("Campus Management API Running");
});


const PORT = 8000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));