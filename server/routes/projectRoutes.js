
import express from "express";

import {
    createProject,
    getProjects,
    updateProject,
    deleteProject,
    getProjectProgress
} from "../controllers/projectController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All project routes require authentication
router.use(protect);

// Create project
router.post("/", createProject);

// Get all projects
router.get("/", getProjects);

// Get project progress
router.get("/:id/progress", getProjectProgress);

// Update project
router.put("/:id", updateProject);

// Delete project
router.delete("/:id", deleteProject);

export default router;
