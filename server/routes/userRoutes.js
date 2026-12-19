
import express from "express";

import { getTeamMembers } from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all team members
router.get("/", authMiddleware, getTeamMembers);

export default router;
