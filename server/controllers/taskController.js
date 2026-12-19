
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

const validPriorities = ["Low", "Medium", "High"];
const validStatuses = ["To Do", "In Progress", "Completed"];

// Validate due date format
const isValidDate = (date) => {
    if (date === undefined || date === null || date === "") {
        return true;
    }

    return (
        typeof date === "string" &&
        !Number.isNaN(new Date(date).getTime())
    );
};

// Validate task due date against project deadline
const validateTaskDueDate = (dueDate, projectDeadline) => {
    if (!dueDate || !projectDeadline) return null;

    const taskDate = new Date(dueDate);
    const deadline = new Date(projectDeadline);

    if (taskDate > deadline) {
        return "Task due date cannot be later than the project deadline";
    }

    return null;
};

// Create Task
export const createTask = async (req, res) => {
    try {
        const {
            title,
            description,
            priority,
            dueDate,
            project,
            assignedTo
        } = req.body;

        if (!title?.trim() || !project) {
            return res.status(400).json({
                success: false,
                message: "Task title and project are required"
            });
        }

        if (priority && !validPriorities.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task priority"
            });
        }

        if (!isValidDate(dueDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date"
            });
        }

        const existingProject = await Project.findOne({
            _id: project,
            createdBy: req.user._id
        });

        if (!existingProject) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const dateError = validateTaskDueDate(
            dueDate,
            existingProject.deadline
        );

        if (dateError) {
            return res.status(400).json({
                success: false,
                message: dateError
            });
        }

        if (assignedTo) {
            const user = await User.findById(assignedTo);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Assigned user not found"
                });
            }
        }

        const task = await Task.create({
            title: title.trim(),
            description: description || "",
            priority: priority || "Medium",
            dueDate: dueDate || null,
            project,
            assignedTo: assignedTo || null,
            createdBy: req.user._id
        });

        await task.populate("assignedTo", "name email");

        res.status(201).json({
            success: true,
            message: "Task created successfully",
            task
        });

    } catch (error) {
        console.error("Create Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to create task"
        });
    }
};


// Get All Tasks
export const getTasks = async (req, res) => {
    try {
        const { projectId } = req.params;

        const project = await Project.findOne({
            _id: projectId,
            createdBy: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }

        const tasks = await Task.find({
            project: projectId,
            createdBy: req.user._id
        })
            .populate("assignedTo", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get Tasks Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch tasks"
        });
    }
};


// Update Task
export const updateTask = async (req, res) => {
    try {
        const task = await Task.findOne({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const {
            title,
            description,
            status,
            priority,
            dueDate,
            assignedTo
        } = req.body;

        if (title !== undefined && !title.trim()) {
            return res.status(400).json({
                success: false,
                message: "Task title cannot be empty"
            });
        }

        if (status !== undefined && !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task status"
            });
        }

        if (priority !== undefined && !validPriorities.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid task priority"
            });
        }

        if (dueDate !== undefined && !isValidDate(dueDate)) {
            return res.status(400).json({
                success: false,
                message: "Invalid due date"
            });
        }

        const project = await Project.findOne({
            _id: task.project,
            createdBy: req.user._id
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Associated project not found"
            });
        }

        const updatedDueDate =
            dueDate !== undefined ? dueDate : task.dueDate;

        const dateError = validateTaskDueDate(
            updatedDueDate,
            project.deadline
        );

        if (dateError) {
            return res.status(400).json({
                success: false,
                message: dateError
            });
        }

        if (assignedTo) {
            const user = await User.findById(assignedTo);

            if (!user) {
                return res.status(404).json({
                    success: false,
                    message: "Assigned user not found"
                });
            }
        }

        if (title !== undefined) task.title = title.trim();
        if (description !== undefined) task.description = description;
        if (status !== undefined) task.status = status;
        if (priority !== undefined) task.priority = priority;

        if (dueDate !== undefined) {
            task.dueDate = dueDate || null;
        }

        if (assignedTo !== undefined) {
            task.assignedTo = assignedTo || null;
        }

        await task.save();
        await task.populate("assignedTo", "name email");

        res.status(200).json({
            success: true,
            message: "Task updated successfully",
            task
        });

    } catch (error) {
        console.error("Update Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update task"
        });
    }
};


// Delete Task
export const deleteTask = async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            createdBy: req.user._id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });

    } catch (error) {
        console.error("Delete Task Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete task"
        });
    }
};
