
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import userRoutes from "./routes/userRoutes.js";

dotenv.config();

const app = express();

// CORS Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));

// Body Parser
app.use(express.json());

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// API Health Check
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to DevTask API"
    });
});

// Handle Unknown Routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    });
});

// Centralized Error Handler
app.use((error, req, res, next) => {
    console.error("API Error:", error);

    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: Object.values(error.errors).map(
                (item) => item.message
            )
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID or data format"
        });
    }

    res.status(error.status || 500).json({
        success: false,
        message: error.status
            ? error.message
            : "Internal server error"
    });
});

// Export app for automated testing
export default app;

// Start Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server Startup Failed:", error.message);
        process.exit(1);
    }
};

// Start only when this file is executed directly
if (process.argv[1] && process.argv[1].endsWith("server.js")) {
    startServer();
}
