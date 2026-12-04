
const express = require("express");
const dotenv = require("dotenv");
const http = require("http");
const { Server } = require("socket.io");

dotenv.config();

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const notesRoutes = require("./routes/notesRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const roleMiddleware = require("./middleware/roleMiddleware");
const chat = require("./sockets/chat");

const app = express();
const server = http.createServer(app);

// Socket.IO
const io = new Server(server, {
    cors: {
        origin: "*"
    }
});

app.use(express.json());

// Database
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);

// Home Route
app.get("/", (req, res) => {
    res.send("Secure Connect Server Running");
});

// Protected Route
app.get("/api/profile", authMiddleware, (req, res) => {
    res.json({
        message: "Protected Route Accessed",
        user: req.user
    });
});

// Admin Route
app.get("/api/admin", authMiddleware, roleMiddleware, (req, res) => {
    res.json({
        message: "Welcome Admin"
    });
});

// Chat
chat(io);

// Start Server
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});