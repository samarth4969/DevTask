
import express from "express";

import {
    createTask,
    getTasks,
    updateTask,
    deleteTask
} from "../controllers/taskController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

// Create task
router.post("/", createTask);

// Get tasks by project
router.get("/project/:projectId", getTasks);

// Update task
router.put("/:id", updateTask);

// Delete task
router.delete("/:id", deleteTask);

export default router;
