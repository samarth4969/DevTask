
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../services/api";
import "../App.css";

function TeamMemberTasks() {
    const { userId } = useParams();

    const [member, setMember] = useState(null);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    const fetchMemberTasks = async () => {
        try {
            setLoading(true);
            setError("");

            // Fetch team members
            const response = await API.get("/users");
            const users = response.data.users || [];

            const selectedMember = users.find(
                (user) => user._id === userId
            );

            if (!selectedMember) {
                setError("Team member not found.");
                return;
            }

            setMember(selectedMember);

            // Fetch projects
            const projectResponse = await API.get("/projects");
            const projects = projectResponse.data.projects || [];

            // Fetch tasks from all projects
            const taskResponses = await Promise.all(
                projects.map(async (project) => {
                    try {
                        const result = await API.get(
                            `/tasks/project/${project._id}`
                        );

                        return (result.data.tasks || []).map((task) => ({
                            ...task,
                            projectName: project.name,
                            projectId: project._id
                        }));

                    } catch (error) {
                        console.error(
                            `Failed to fetch tasks for ${project.name}:`,
                            error
                        );

                        return [];
                    }
                })
            );

            // Filter tasks assigned to selected member
            const assignedTasks = taskResponses
                .flat()
                .filter((task) => {
                    const assignedId =
                        typeof task.assignedTo === "object"
                            ? task.assignedTo?._id
                            : task.assignedTo;

                    return assignedId === userId;
                });

            setTasks(assignedTasks);

        } catch (error) {
            console.error("Team member tasks error:", error);

            setError(
                error.response?.data?.message ||
                "Failed to load team member details."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMemberTasks();
    }, [userId]);

    const isOverdue = (date, status) => {
        if (!date || status === "Completed") return false;

        const dueDate = new Date(date);
        dueDate.setHours(0, 0, 0, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return dueDate < today;
    };

    const formatDate = (date) => {
        if (!date) return "Not set";

        return new Date(date).toLocaleDateString();
    };

    // Filter assigned tasks
    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const matchesSearch =
                task.title.toLowerCase().includes(
                    searchTerm.toLowerCase()
                );

            const matchesStatus =
                statusFilter === "All" ||
                task.status === statusFilter;

            const matchesPriority =
                priorityFilter === "All" ||
                task.priority === priorityFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority
            );
        });
    }, [tasks, searchTerm, statusFilter, priorityFilter]);

    if (loading) {
        return (
            <div className="dashboard-container">
                <p>Loading team member details...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="dashboard-container">
                <p className="team-error">{error}</p>
                <Link to="/dashboard">Back to Dashboard</Link>
            </div>
        );
    }

    // Task statistics
    const totalTasks = tasks.length;

    const pendingTasks = tasks.filter(
        (task) => task.status === "To Do"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    const overdueTasks = tasks.filter(
        (task) => isOverdue(task.dueDate, task.status)
    ).length;

    const completionPercentage = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    return (
        <div className="dashboard-container">

            {/* Header */}
            <div className="dashboard-header">

                <div>
                    <h1>Team Member Details</h1>
                    <p>Assigned task overview</p>
                </div>

                <Link to="/dashboard" className="back-dashboard-btn">
                    Back to Dashboard
                </Link>

            </div>

            {/* Member Profile */}
            <div className="team-detail-profile">

                <div className="team-detail-avatar">
                    {member?.name?.charAt(0).toUpperCase() || "U"}
                </div>

                <div>
                    <h2>{member?.name}</h2>
                    <p>{member?.email}</p>
                    <span>{member?.role}</span>
                </div>

            </div>

            {/* Statistics */}
            <h2>Task Statistics</h2>

            <div className="task-stats">

                <div className="stat-card">
                    <h3>{totalTasks}</h3>
                    <p>Total Tasks</p>
                </div>

                <div className="stat-card">
                    <h3>{pendingTasks}</h3>
                    <p>Pending</p>
                </div>

                <div className="stat-card">
                    <h3>{inProgressTasks}</h3>
                    <p>In Progress</p>
                </div>

                <div className="stat-card">
                    <h3>{completedTasks}</h3>
                    <p>Completed</p>
                </div>

                <div className="stat-card">
                    <h3>{overdueTasks}</h3>
                    <p>Overdue</p>
                </div>

            </div>

            {/* Completion Progress */}
            <div className="team-detail-progress">

                <div className="progress-header">
                    <h3>Task Completion</h3>
                    <strong>{completionPercentage}%</strong>
                </div>

                <div className="progress-track">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${completionPercentage}%`
                        }}
                    />
                </div>

            </div>

            {/* Assigned Tasks */}
            <div className="team-detail-tasks">

                <h2>Assigned Tasks</h2>

                {/* Search and Filters */}
                <div className="team-task-filters">

                    <input
                        type="text"
                        placeholder="Search tasks by title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="To Do">To Do</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                    </select>

                    <select
                        value={priorityFilter}
                        onChange={(e) => setPriorityFilter(e.target.value)}
                    >
                        <option value="All">All Priorities</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>

                </div>

                <p className="team-task-result-count">
                    Showing {filteredTasks.length} of {totalTasks} tasks
                </p>

                {filteredTasks.length === 0 ? (

                    <p>No matching tasks found.</p>

                ) : (

                    <div className="team-detail-task-grid">

                        {filteredTasks.map((task) => (

                            <div
                                className="team-detail-task-card"
                                key={task._id}
                            >

                                <h3>{task.title}</h3>

                                <p>
                                    {task.description ||
                                        "No description available"}
                                </p>

                                <p>
                                    <strong>Project:</strong>{" "}
                                    {task.projectName}
                                </p>

                                <p>
                                    <strong>Priority:</strong>{" "}
                                    {task.priority}
                                </p>

                                <p>
                                    <strong>Status:</strong>{" "}
                                    {task.status}
                                </p>

                                <p>
                                    <strong>Due Date:</strong>{" "}
                                    {formatDate(task.dueDate)}
                                </p>

                                {isOverdue(
                                    task.dueDate,
                                    task.status
                                ) && (
                                    <span className="task-overdue-label">
                                        Overdue
                                    </span>
                                )}

                                <div className="team-task-actions">

                                    <Link
                                        to={`/projects/${task.projectId}/tasks`}
                                        className="team-view-project-btn"
                                    >
                                        View Project Tasks
                                    </Link>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </div>

        </div>
    );
}

export default TeamMemberTasks;
