
import User from "../models/User.js";
import Task from "../models/Task.js";

// Get all team members with task workload statistics
export const getTeamMembers = async (req, res) => {
    try {
        // Fetch registered users except the logged-in user
        const users = await User.find({
            _id: { $ne: req.user._id }
        })
            .select("name email role")
            .sort({ name: 1 });

        const userIds = users.map((user) => user._id);

        // Calculate task statistics for each team member
        const taskStatistics = await Task.aggregate([
            {
                $match: {
                    createdBy: req.user._id,
                    assignedTo: { $in: userIds }
                }
            },
            {
                $group: {
                    _id: "$assignedTo",

                    totalTasks: {
                        $sum: 1
                    },

                    pendingTasks: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "To Do"] },
                                1,
                                0
                            ]
                        }
                    },

                    inProgressTasks: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "In Progress"] },
                                1,
                                0
                            ]
                        }
                    },

                    completedTasks: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Completed"] },
                                1,
                                0
                            ]
                        }
                    },

                    overdueTasks: {
                        $sum: {
                            $cond: [
                                {
                                    $and: [
                                        {
                                            $ne: ["$status", "Completed"]
                                        },
                                        {
                                            $ne: ["$dueDate", null]
                                        },
                                        {
                                            $lt: ["$dueDate", new Date()]
                                        }
                                    ]
                                },
                                1,
                                0
                            ]
                        }
                    }
                }
            }
        ]);

        // Combine user information and task statistics
        const teamMembers = users.map((user) => {
            const stats = taskStatistics.find(
                (item) =>
                    item._id.toString() === user._id.toString()
            );

            const totalTasks = stats?.totalTasks || 0;
            const completedTasks = stats?.completedTasks || 0;

            const completionPercentage = totalTasks === 0
                ? 0
                : Math.round(
                    (completedTasks / totalTasks) * 100
                );

            return {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,

                taskStats: {
                    totalTasks,
                    pendingTasks: stats?.pendingTasks || 0,
                    inProgressTasks: stats?.inProgressTasks || 0,
                    completedTasks,
                    overdueTasks: stats?.overdueTasks || 0,
                    completionPercentage
                }
            };
        });

        res.status(200).json({
            success: true,
            message: "Team members fetched successfully",
            count: teamMembers.length,
            users: teamMembers
        });

    } catch (error) {
        console.error("Get Team Members Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch team members"
        });
    }
};
