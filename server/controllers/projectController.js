
import Project from "../models/Project.js";
import Task from "../models/Task.js";

const validStatuses = ["Planning", "Active", "Completed"];

// Validate project dates
const validateProjectDates = (startDate, deadline) => {
    if (startDate && Number.isNaN(new Date(startDate).getTime())) {
        return "Invalid project start date";
    }

    if (deadline && Number.isNaN(new Date(deadline).getTime())) {
        return "Invalid project deadline";
    }

    if (startDate && deadline) {
        const start = new Date(startDate);
        const end = new Date(deadline);

        if (end < start) {
            return "Deadline cannot be earlier than the start date";
        }
    }

    return null;
};

// Create Project
export const createProject = async (req, res) => {
    try {
        const {
            name,
            description,
            status,
            startDate,
            deadline
        } = req.body;

        if (!name?.trim() || !description?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name and description are required"
            });
        }

        if (status && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project status"
            });
        }

        const dateError = validateProjectDates(startDate, deadline);

        if (dateError) {
            return res.status(400).json({
                success: false,
                message: dateError
            });
        }

        const project = await Project.create({
            name: name.trim(),
            description: description.trim(),
            status: status || "Planning",
            startDate: startDate || null,
            deadline: deadline || null,
            createdBy: req.user._id
        });

        res.status(201).json({
            success: true,
            message: "Project created successfully",
            project
        });

    } catch (error) {
        console.error("Create Project Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create project"
        });
    }
};


// Get All Projects
export const getProjects = async (req, res) => {
    try {
        const projects = await Project.find({
            createdBy: req.user._id
        }).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: projects.length,
            projects
        });

    } catch (error) {
        console.error("Get Projects Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch projects"
        });
    }
};


// Update Project
export const updateProject = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const {
            name,
            description,
            status,
            startDate,
            deadline
        } = req.body;

        if (name !== undefined && !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name cannot be empty"
            });
        }

        if (description !== undefined && !description.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project description cannot be empty"
            });
        }

        if (status !== undefined && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project status"
            });
        }

        const updatedStartDate =
            startDate !== undefined ? startDate : project.startDate;

        const updatedDeadline =
            deadline !== undefined ? deadline : project.deadline;

        const dateError = validateProjectDates(
            updatedStartDate,
            updatedDeadline
        );

        if (dateError) {
            return res.status(400).json({
                success: false,
                message: dateError
            });
        }

        if (name !== undefined) project.name = name.trim();
        if (description !== undefined) {
            project.description = description.trim();
        }
        if (status !== undefined) project.status = status;
        if (startDate !== undefined) {
            project.startDate = startDate || null;
        }
        if (deadline !== undefined) {
            project.deadline = deadline || null;
        }

        await project.save();

        res.status(200).json({
            success: true,
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        console.error("Update Project Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update project"
        });
    }
};


// Delete Project and Associated Tasks
export const deleteProject = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        await Task.deleteMany({
            project: project._id
        });

        await Project.findByIdAndDelete(project._id);

        res.status(200).json({
            success: true,
            message: "Project and associated tasks deleted successfully"
        });

    } catch (error) {
        console.error("Delete Project Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete project"
        });
    }
};


// Get Project Progress
export const getProjectProgress = async (req, res) => {
    try {
        const project = await Project.findOne({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const totalTasks = await Task.countDocuments({
            project: project._id,
            createdBy: req.user._id
        });

        const completedTasks = await Task.countDocuments({
            project: project._id,
            createdBy: req.user._id,
            status: "Completed"
        });

        const progress = totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        res.status(200).json({
            success: true,
            totalTasks,
            completedTasks,
            progress
        });

    } catch (error) {
        console.error("Get Project Progress Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to calculate project progress"
        });
    }
};
