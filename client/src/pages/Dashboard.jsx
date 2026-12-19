
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    FolderKanban,
    FolderCheck,
    CirclePlay,
    ListTodo,
    Clock3,
    CheckCircle2,
    AlertTriangle,
    CalendarDays,
    Users,
    Plus,
    Search,
    ArrowRight,
    Trash2,
    BriefcaseBusiness,
    TrendingUp
} from "lucide-react";

import API from "../services/api";
import "../App.css";

function Dashboard() {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    const [projects, setProjects] = useState([]);
    const [projectProgress, setProjectProgress] = useState({});
    const [allTasks, setAllTasks] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);

    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");

    const [loading, setLoading] = useState(true);

    const [name, setName] = useState("");
    const [description, setDescription] = useState("");
    const [startDate, setStartDate] = useState("");
    const [deadline, setDeadline] = useState("");

    const [error, setError] = useState("");
    const [creating, setCreating] = useState(false);
    const [success, setSuccess] = useState("");

    // Date helpers
    const getToday = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    };

    const isOverdue = (date, status) => {
        if (!date || status === "Completed") return false;

        const due = new Date(date);
        due.setHours(0, 0, 0, 0);

        return due < getToday();
    };

    const isUpcoming = (date, status) => {
        if (!date || status === "Completed") return false;

        const due = new Date(date);
        due.setHours(0, 0, 0, 0);

        const today = getToday();
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);

        return due >= today && due <= nextWeek;
    };

    const formatDate = (date) => {
        if (!date) return "Not specified";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    };

    // Fetch projects
    const fetchProjects = async () => {
        try {
            const response = await API.get("/projects");
            const projectList = response.data.projects || [];

            setProjects(projectList);
            setError("");

            await Promise.all([
                fetchAllProjectProgress(projectList),
                fetchAllTasks(projectList)
            ]);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch projects"
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch project progress
    const fetchAllProjectProgress = async (projectList) => {
        const results = await Promise.all(
            projectList.map(async (project) => {
                try {
                    const response = await API.get(
                        `/projects/${project._id}/progress`
                    );

                    return {
                        projectId: project._id,
                        progress: response.data.progress ?? 0
                    };

                } catch (error) {
                    console.error(
                        "Failed to fetch project progress:",
                        error
                    );

                    return {
                        projectId: project._id,
                        progress: 0
                    };
                }
            })
        );

        const progressMap = {};

        results.forEach((item) => {
            progressMap[item.projectId] = item.progress;
        });

        setProjectProgress(progressMap);
    };

    // Fetch tasks
    const fetchAllTasks = async (projectList) => {
        const results = await Promise.all(
            projectList.map(async (project) => {
                try {
                    const response = await API.get(
                        `/tasks/project/${project._id}`
                    );

                    return response.data.tasks || [];

                } catch (error) {
                    console.error(
                        `Failed to fetch tasks for ${project.name}:`,
                        error
                    );

                    return [];
                }
            })
        );

        setAllTasks(results.flat());
    };

    // Fetch team members
    const fetchTeamMembers = async () => {
        try {
            const response = await API.get("/users");
            setTeamMembers(response.data.users || []);
        } catch (error) {
            console.error("Failed to fetch team members:", error);
        }
    };

    useEffect(() => {
        fetchProjects();
        fetchTeamMembers();
    }, []);

    // Create project
    const handleCreateProject = async (e) => {
        e.preventDefault();

        if (startDate && deadline && deadline < startDate) {
            setError(
                "Project deadline cannot be before the start date"
            );
            return;
        }

        setError("");
        setSuccess("");
        setCreating(true);

        try {
            await API.post("/projects", {
                name: name.trim(),
                description: description.trim(),
                startDate: startDate || undefined,
                deadline: deadline || undefined
            });

            setName("");
            setDescription("");
            setStartDate("");
            setDeadline("");

            await fetchProjects();

            setSuccess("Project created successfully!");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to create project"
            );
        } finally {
            setCreating(false);
        }
    };

    // Update project status
    const handleProjectStatusChange = async (
        projectId,
        newStatus
    ) => {
        setError("");

        try {
            await API.put(`/projects/${projectId}`, {
                status: newStatus
            });

            await fetchProjects();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update project status"
            );
        }
    };

    // Delete project
    const handleDeleteProject = async (projectId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this project and its tasks?"
        );

        if (!confirmDelete) return;

        setError("");

        try {
            await API.delete(`/projects/${projectId}`);

            await fetchProjects();
            await fetchTeamMembers();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete project"
            );
        }
    };

    // Project statistics
    const totalProjects = projects.length;

    const activeProjects = projects.filter(
        (project) => project.status === "Active"
    ).length;

    const completedProjects = projects.filter(
        (project) => project.status === "Completed"
    ).length;

    // Task statistics
    const totalTasks = allTasks.length;

    const pendingTasks = allTasks.filter(
        (task) => task.status === "To Do"
    ).length;

    const inProgressTasks = allTasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const completedTasks = allTasks.filter(
        (task) => task.status === "Completed"
    ).length;

    // Upcoming deadlines
    const upcomingProjects = projects
        .filter((project) =>
            isUpcoming(project.deadline, project.status)
        )
        .map((project) => ({
            id: project._id,
            name: project.name,
            deadline: project.deadline,
            type: "Project"
        }));

    const upcomingTasks = allTasks
        .filter((task) =>
            isUpcoming(task.dueDate, task.status)
        )
        .map((task) => ({
            id: task._id,
            name: task.title,
            deadline: task.dueDate,
            type: "Task",
            projectId: task.project
        }));

    const upcomingDeadlines = [
        ...upcomingProjects,
        ...upcomingTasks
    ].sort(
        (a, b) =>
            new Date(a.deadline) - new Date(b.deadline)
    );

    // Overdue statistics
    const overdueProjects = projects.filter(
        (project) =>
            isOverdue(project.deadline, project.status)
    ).length;

    const overdueTasks = allTasks.filter(
        (task) =>
            isOverdue(task.dueDate, task.status)
    ).length;

    // Project search and filtering
    const filteredProjects = projects.filter((project) => {
        const matchesSearch = project.name
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        const matchesStatus =
            statusFilter === "All" ||
            project.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const taskCompletion = totalTasks > 0
        ? Math.round((completedTasks / totalTasks) * 100)
        : 0;

    // Loading screen
    if (loading) {
        return (
            <div className="dashboard-container">
                <div className="dashboard-loading">
                    <div className="dashboard-spinner"></div>
                    <h3>Preparing your workspace</h3>
                    <p>Loading your projects and team information...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-container" id="dashboard">

            {/* Welcome Header */}
            <div className="dashboard-header">

                <div className="user-profile">

                    <div className="profile-avatar">
                        {user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <div>
                        <span className="dashboard-eyebrow">
                            YOUR WORKSPACE
                        </span>

                        <h1>
                            Welcome back, {user?.name?.split(" ")[0] || "User"}!
                        </h1>

                        <p>
                            Here's what's happening with your projects today.
                        </p>
                    </div>

                </div>

                <div className="dashboard-date">
                    <CalendarDays size={17} />
                    {new Date().toLocaleDateString("en-IN", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                    })}
                </div>

            </div>

            {/* Error and success messages */}
            {error && (
                <div className="dashboard-alert dashboard-alert-error">
                    <AlertTriangle size={18} />
                    {error}
                </div>
            )}

            {success && (
                <div className="dashboard-alert dashboard-alert-success">
                    <CheckCircle2 size={18} />
                    {success}
                </div>
            )}

            {/* Project Overview */}
            <div className="dashboard-section-heading">
                <div>
                    <h2>Project Overview</h2>
                    <p>Track the progress of your workspace.</p>
                </div>
            </div>

            <div className="project-stats">

                <div className="stat-card dashboard-stat-card">
                    <div className="stat-icon stat-icon-purple">
                        <FolderKanban size={22} />
                    </div>
                    <h3>{totalProjects}</h3>
                    <p>Total Projects</p>
                </div>

                <div className="stat-card dashboard-stat-card">
                    <div className="stat-icon stat-icon-blue">
                        <CirclePlay size={22} />
                    </div>
                    <h3>{activeProjects}</h3>
                    <p>Active Projects</p>
                </div>

                <div className="stat-card dashboard-stat-card">
                    <div className="stat-icon stat-icon-indigo">
                        <FolderCheck size={22} />
                    </div>
                    <h3>{completedProjects}</h3>
                    <p>Completed Projects</p>
                </div>

            </div>

            {/* Task Overview */}
            <div className="dashboard-section-heading" id="tasks">
                <div>
                    <h2>Task Overview</h2>
                    <p>Monitor your team's task completion.</p>
                </div>
            </div>

            <div className="task-stats">

                <div className="stat-card dashboard-stat-card">
                    <div className="stat-icon stat-icon-purple">
                        <ListTodo size={22} />
                    </div>
                    <h3>{totalTasks}</h3>
                    <p>Total Tasks</p>
                </div>

                <div className="stat-card dashboard-stat-card">
                    <div className="stat-icon stat-icon-orange">
                        <Clock3 size={22} />
                    </div>
                    <h3>{pendingTasks}</h3>
                    <p>Pending Tasks</p>
                </div>

                <div className="stat-card dashboard-stat-card">
                    <div className="stat-icon stat-icon-blue">
                        <TrendingUp size={22} />
                    </div>
                    <h3>{inProgressTasks}</h3>
                    <p>In Progress</p>
                </div>

                <div className="stat-card dashboard-stat-card">
                    <div className="stat-icon stat-icon-indigo">
                        <CheckCircle2 size={22} />
                    </div>
                    <h3>{completedTasks}</h3>
                    <p>Completed Tasks</p>
                </div>

            </div>

            {/* Task Completion Summary */}
            <div className="dashboard-completion-card">
                <div className="completion-info">
                    <div>
                        <h3>Overall Task Completion</h3>
                        <p>
                            {completedTasks} out of {totalTasks} tasks completed
                        </p>
                    </div>

                    <strong>{taskCompletion}%</strong>
                </div>

                <div className="completion-track">
                    <div
                        className="completion-fill"
                        style={{ width: `${taskCompletion}%` }}
                    />
                </div>
            </div>

            {/* Deadline Overview */}
            <div className="dashboard-section-heading">
                <div>
                    <h2>Deadline Overview</h2>
                    <p>Stay on top of upcoming and overdue work.</p>
                </div>
            </div>

            <div className="deadline-summary dashboard-deadline-grid">

                <div className="dashboard-deadline-item">
                    <div className="stat-icon stat-icon-blue">
                        <CalendarDays size={21} />
                    </div>
                    <div>
                        <h3>{upcomingDeadlines.length}</h3>
                        <p>Due in next 7 days</p>
                    </div>
                </div>

                <div className="dashboard-deadline-item">
                    <div className="stat-icon stat-icon-orange">
                        <AlertTriangle size={21} />
                    </div>
                    <div>
                        <h3>{overdueProjects}</h3>
                        <p>Overdue Projects</p>
                    </div>
                </div>

                <div className="dashboard-deadline-item">
                    <div className="stat-icon stat-icon-purple">
                        <Clock3 size={21} />
                    </div>
                    <div>
                        <h3>{overdueTasks}</h3>
                        <p>Overdue Tasks</p>
                    </div>
                </div>

            </div>

            {/* Upcoming Deadlines */}
            <div className="upcoming-deadlines">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Upcoming Deadlines</h2>
                        <p>Projects and tasks that need your attention.</p>
                    </div>
                </div>

                {upcomingDeadlines.length === 0 ? (
                    <div className="dashboard-empty-state">
                        <CalendarDays size={30} />
                        <h3>You're all caught up!</h3>
                        <p>No upcoming deadlines in the next 7 days.</p>
                    </div>
                ) : (
                    <div className="deadline-list">

                        {upcomingDeadlines.map((item) => (

                            <div
                                className="deadline-card"
                                key={`${item.type}-${item.id}`}
                            >

                                <div>
                                    <span className="deadline-type">
                                        {item.type}
                                    </span>

                                    <h3>{item.name}</h3>

                                    <p>
                                        Due: {formatDate(item.deadline)}
                                    </p>
                                </div>

                                {item.type === "Task" && item.projectId && (
                                    <Link
                                        to={`/projects/${
                                            typeof item.projectId === "object"
                                                ? item.projectId._id
                                                : item.projectId
                                        }/tasks`}
                                    >
                                        View Task <ArrowRight size={15} />
                                    </Link>
                                )}

                                {item.type === "Project" && (
                                    <Link
                                        to={`/projects/${item.id}/tasks`}
                                    >
                                        View Project <ArrowRight size={15} />
                                    </Link>
                                )}

                            </div>

                        ))}

                    </div>
                )}

            </div>

            {/* Team Management */}
            <div className="team-section" id="team">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Team Management</h2>
                        <p>Monitor your team's workload and performance.</p>
                    </div>

                    <div className="dashboard-section-icon">
                        <Users size={21} />
                    </div>
                </div>

                {teamMembers.length === 0 ? (
                    <div className="dashboard-empty-state">
                        <Users size={30} />
                        <h3>No team members yet</h3>
                        <p>Other registered users will appear here.</p>
                    </div>
                ) : (

                    <div className="team-grid">

                        {teamMembers.map((member) => {

                            const stats = member.taskStats || {};

                            const memberTotal = stats.totalTasks || 0;
                            const memberPending = stats.pendingTasks || 0;
                            const memberInProgress = stats.inProgressTasks || 0;
                            const memberCompleted = stats.completedTasks || 0;
                            const memberOverdue = stats.overdueTasks || 0;

                            const completionPercentage =
                                stats.completionPercentage ??
                                (memberTotal > 0
                                    ? Math.round(
                                        (memberCompleted / memberTotal) * 100
                                    )
                                    : 0);

                            return (
                                <Link
                                    to={`/team/${member._id}/tasks`}
                                    className="team-card team-card-clickable"
                                    key={member._id}
                                >

                                    <div className="team-member-header">

                                        <div className="team-avatar">
                                            {member.name
                                                ?.charAt(0)
                                                .toUpperCase() || "U"}
                                        </div>

                                        <div>
                                            <h3>{member.name}</h3>
                                            <p>{member.email}</p>
                                            <span>{member.role}</span>
                                        </div>

                                    </div>

                                    <div className="team-task-summary">

                                        <h4>
                                            Total Assigned Tasks: {memberTotal}
                                        </h4>

                                        <p>Pending: {memberPending}</p>
                                        <p>In Progress: {memberInProgress}</p>
                                        <p>Completed: {memberCompleted}</p>

                                        <p>
                                            Overdue:{" "}
                                            <strong className={
                                                memberOverdue > 0
                                                    ? "team-overdue"
                                                    : ""
                                            }>
                                                {memberOverdue}
                                            </strong>
                                        </p>

                                    </div>

                                    <div className="team-progress">

                                        <div className="progress-header">
                                            <span>Completion</span>
                                            <strong>
                                                {completionPercentage}%
                                            </strong>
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

                                    <p className="team-card-view">
                                        View Assigned Tasks <ArrowRight size={15} />
                                    </p>

                                </Link>
                            );
                        })}

                    </div>
                )}

            </div>

            {/* Create Project */}
            <div className="project-form dashboard-create-project">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>Create New Project</h2>
                        <p>Start organizing your next project.</p>
                    </div>

                    <div className="dashboard-section-icon">
                        <Plus size={21} />
                    </div>
                </div>

                <form onSubmit={handleCreateProject}>

                    <label htmlFor="projectName">Project Name</label>

                    <input
                        id="projectName"
                        type="text"
                        placeholder="Enter project name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={100}
                        required
                    />

                    <label htmlFor="projectDescription">
                        Project Description
                    </label>

                    <textarea
                        id="projectDescription"
                        placeholder="Describe your project..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                    />

                    <div className="dashboard-date-fields">

                        <div>
                            <label htmlFor="projectStartDate">
                                Project Start Date
                            </label>

                            <input
                                id="projectStartDate"
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>

                        <div>
                            <label htmlFor="projectDeadline">
                                Project Deadline
                            </label>

                            <input
                                id="projectDeadline"
                                type="date"
                                value={deadline}
                                min={startDate || undefined}
                                onChange={(e) => setDeadline(e.target.value)}
                            />
                        </div>

                    </div>

                    <button
                        type="submit"
                        className="primary-btn dashboard-create-btn"
                        disabled={creating}
                    >
                        <Plus size={17} />
                        {creating ? "Creating Project..." : "Create Project"}
                    </button>

                </form>

            </div>

            {/* Projects Section */}
            <div className="projects-section" id="projects">

                <div className="dashboard-section-heading">
                    <div>
                        <h2>My Projects</h2>
                        <p>Manage and track all your projects.</p>
                    </div>

                    <div className="dashboard-project-count">
                        <BriefcaseBusiness size={17} />
                        {totalProjects} Projects
                    </div>
                </div>

                <div className="dashboard-project-filters">

                    <div className="dashboard-search-wrapper">
                        <Search size={18} />

                        <input
                            type="text"
                            className="project-search"
                            placeholder="Search projects by name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <select
                        className="project-filter"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Projects</option>
                        <option value="Planning">Planning</option>
                        <option value="Active">Active</option>
                        <option value="Completed">Completed</option>
                    </select>

                </div>

                {filteredProjects.length === 0 ? (

                    <div className="dashboard-empty-state">
                        <FolderKanban size={30} />
                        <h3>No matching projects found</h3>
                        <p>Create a project or change your search filters.</p>
                    </div>

                ) : (

                    <div className="projects-grid">

                        {filteredProjects.map((project) => {

                            const progress =
                                projectProgress[project._id] ?? 0;

                            return (
                                <div
                                    className="project-card"
                                    key={project._id}
                                >

                                    <div className="dashboard-project-card-header">
                                        <div className="project-card-icon">
                                            <FolderKanban size={20} />
                                        </div>

                                        <span
                                            className={`project-status-badge project-status-${project.status.toLowerCase()}`}
                                        >
                                            {project.status}
                                        </span>
                                    </div>

                                    <h3>{project.name}</h3>

                                    <p className="dashboard-project-description">
                                        {project.description}
                                    </p>

                                    <div className="project-progress">

                                        <div className="progress-header">
                                            <span>Project Progress</span>
                                            <strong>{progress}%</strong>
                                        </div>

                                        <div className="progress-track">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: `${progress}%`
                                                }}
                                            />
                                        </div>

                                    </div>

                                    <div className="dashboard-project-dates">

                                        {project.startDate && (
                                            <p>
                                                <CalendarDays size={15} />
                                                Start: {formatDate(project.startDate)}
                                            </p>
                                        )}

                                        {project.deadline && (
                                            <p>
                                                <Clock3 size={15} />
                                                Deadline: {formatDate(project.deadline)}

                                                {isOverdue(
                                                    project.deadline,
                                                    project.status
                                                ) && (
                                                    <span className="project-overdue">
                                                        Overdue
                                                    </span>
                                                )}
                                            </p>
                                        )}

                                    </div>

                                    <label className="dashboard-status-label">
                                        Update Project Status
                                    </label>

                                    <select
                                        className="project-status-select"
                                        value={project.status}
                                        onChange={(e) =>
                                            handleProjectStatusChange(
                                                project._id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="Planning">Planning</option>
                                        <option value="Active">Active</option>
                                        <option value="Completed">Completed</option>
                                    </select>

                                    <div className="project-actions">

                                        <Link
                                            to={`/projects/${project._id}/tasks`}
                                            className="dashboard-view-project"
                                        >
                                            View Tasks <ArrowRight size={16} />
                                        </Link>

                                        <button
                                            className="delete-btn"
                                            onClick={() =>
                                                handleDeleteProject(project._id)
                                            }
                                            title="Delete project"
                                            aria-label={`Delete ${project.name}`}
                                        >
                                            <Trash2 size={17} />
                                        </button>

                                    </div>

                                </div>
                            );
                        })}

                    </div>

                )}

            </div>

        </div>
    );
}

export default Dashboard;
