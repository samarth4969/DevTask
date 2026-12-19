
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../services/api";
import "../App.css";

function Tasks() {
    const { projectId } = useParams();

    const [tasks, setTasks] = useState([]);
    const [teamMembers, setTeamMembers] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Create task form states
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [dueDate, setDueDate] = useState("");
    const [assignedTo, setAssignedTo] = useState("");
    const [creating, setCreating] = useState(false);

    // Search and filter states
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [priorityFilter, setPriorityFilter] = useState("All");

    // Edit task states
    const [editingTask, setEditingTask] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [editPriority, setEditPriority] = useState("Medium");
    const [editDueDate, setEditDueDate] = useState("");
    const [editAssignedTo, setEditAssignedTo] = useState("");
    const [savingEdit, setSavingEdit] = useState(false);

    // Task statistics
    const totalTasks = tasks.length;

    const todoTasks = tasks.filter(
        (task) => task.status === "To Do"
    ).length;

    const inProgressTasks = tasks.filter(
        (task) => task.status === "In Progress"
    ).length;

    const completedTasks = tasks.filter(
        (task) => task.status === "Completed"
    ).length;

    // Check whether task is overdue
    const isOverdue = (task) => {
        if (!task.dueDate || task.status === "Completed") {
            return false;
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const deadline = new Date(task.dueDate);
        deadline.setHours(0, 0, 0, 0);

        return deadline < today;
    };

    // Format date for date input
    const formatDateForInput = (date) => {
        if (!date) return "";

        return new Date(date).toISOString().slice(0, 10);
    };

    // Fetch project tasks
    const fetchTasks = async () => {
        try {
            const response = await API.get(
                `/tasks/project/${projectId}`
            );

            setTasks(response.data.tasks || []);
            setError("");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch tasks"
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch team members
    const fetchTeamMembers = async () => {
        try {
            const response = await API.get("/users");
            setTeamMembers(response.data.users || []);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch team members"
            );
        }
    };

    useEffect(() => {
        fetchTasks();
        fetchTeamMembers();
    }, [projectId]);

    // Create new task
    const handleCreateTask = async (e) => {
        e.preventDefault();

        setError("");
        setCreating(true);

        try {
            await API.post("/tasks", {
                title,
                description,
                priority,
                dueDate: dueDate || undefined,
                project: projectId,
                assignedTo: assignedTo || undefined
            });

            setTitle("");
            setDescription("");
            setPriority("Medium");
            setDueDate("");
            setAssignedTo("");

            await fetchTasks();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to create task"
            );
        } finally {
            setCreating(false);
        }
    };

    // Update task status
    const handleStatusChange = async (taskId, newStatus) => {
        setError("");

        try {
            await API.put(`/tasks/${taskId}`, {
                status: newStatus
            });

            await fetchTasks();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update task status"
            );
        }
    };

    // Open edit form
    const handleEditTask = (task) => {
        setEditingTask(task._id);

        setEditTitle(task.title || "");
        setEditDescription(task.description || "");
        setEditPriority(task.priority || "Medium");
        setEditDueDate(formatDateForInput(task.dueDate));

        setEditAssignedTo(
            task.assignedTo?._id || ""
        );

        setError("");
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditingTask(null);
        setEditTitle("");
        setEditDescription("");
        setEditPriority("Medium");
        setEditDueDate("");
        setEditAssignedTo("");
    };

    // Save edited task
    const handleSaveEdit = async (e) => {
        e.preventDefault();

        if (!editTitle.trim()) {
            setError("Task title is required");
            return;
        }

        setSavingEdit(true);
        setError("");

        try {
            await API.put(`/tasks/${editingTask}`, {
                title: editTitle.trim(),
                description: editDescription,
                priority: editPriority,
                dueDate: editDueDate || null,
                assignedTo: editAssignedTo || null
            });

            handleCancelEdit();
            await fetchTasks();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update task"
            );
        } finally {
            setSavingEdit(false);
        }
    };

    // Delete task
    const handleDeleteTask = async (taskId) => {
        const confirmDelete = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmDelete) return;

        setError("");

        try {
            await API.delete(`/tasks/${taskId}`);
            await fetchTasks();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete task"
            );
        }
    };

    // Apply search and filters
    const filteredTasks = tasks.filter((task) => {
        const matchesSearch = task.title
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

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

    // Reusable Kanban task card
    const renderTaskCard = (task) => (
        <div className="kanban-card" key={task._id}>

            <h4>{task.title}</h4>

            <p>{task.description}</p>

            <span
                className={`priority-badge priority-${task.priority.toLowerCase()}`}
            >
                {task.priority} Priority
            </span>

            {/* Assigned Team Member */}
            <p className="task-assigned-member">
                <strong>Assigned to:</strong>{" "}
                {task.assignedTo?.name || "Unassigned"}
            </p>

            {/* Due Date */}
            {task.dueDate && (
                <p className="task-due-date">
                    <strong>Due Date:</strong>{" "}
                    {new Date(task.dueDate).toLocaleDateString()}
                </p>
            )}

            {/* Overdue Indicator */}
            {isOverdue(task) && (
                <span className="overdue-badge">
                    Overdue
                </span>
            )}

            {/* Task Status */}
            <select
                value={task.status}
                onChange={(e) =>
                    handleStatusChange(task._id, e.target.value)
                }
            >
                <option value="To Do">To Do</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
            </select>

            {/* Task Actions */}
            <div className="task-actions">

                <button
                    type="button"
                    className="edit-task-btn"
                    onClick={() => handleEditTask(task)}
                >
                    Edit Task
                </button>

                <button
                    type="button"
                    className="task-delete-btn"
                    onClick={() => handleDeleteTask(task._id)}
                >
                    Delete Task
                </button>

            </div>

        </div>
    );

    if (loading) {
        return <p>Loading tasks...</p>;
    }

    return (
        <div className="tasks-container">

            {/* Tasks Header */}
            <div className="tasks-header">

                <h1>Project Tasks</h1>

                <Link
                    className="back-link"
                    to="/dashboard"
                >
                    Back to Dashboard
                </Link>

            </div>

            {/* Error Message */}
            {error && (
                <p style={{
                    color: "red",
                    marginBottom: "15px"
                }}>
                    {error}
                </p>
            )}

            {/* Task Statistics */}
            <div className="task-stats">

                <div className="stat-card">
                    <h3>{totalTasks}</h3>
                    <p>Total Tasks</p>
                </div>

                <div className="stat-card">
                    <h3>{todoTasks}</h3>
                    <p>To Do</p>
                </div>

                <div className="stat-card">
                    <h3>{inProgressTasks}</h3>
                    <p>In Progress</p>
                </div>

                <div className="stat-card">
                    <h3>{completedTasks}</h3>
                    <p>Completed</p>
                </div>

            </div>

            {/* Create Task Form */}
            <div className="task-form">

                <h2>Create New Task</h2>

                <form onSubmit={handleCreateTask}>

                    <input
                        type="text"
                        placeholder="Task Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                    />

                    <textarea
                        placeholder="Task Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                    />

                    <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value)}
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>

                    <label>Task Due Date</label>

                    <input
                        type="date"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                    />

                    <label>Assign Team Member</label>

                    <select
                        value={assignedTo}
                        onChange={(e) => setAssignedTo(e.target.value)}
                    >
                        <option value="">Unassigned</option>

                        {teamMembers.map((member) => (
                            <option
                                key={member._id}
                                value={member._id}
                            >
                                {member.name} ({member.email})
                            </option>
                        ))}
                    </select>

                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={creating}
                    >
                        {creating ? "Creating..." : "Create Task"}
                    </button>

                </form>

            </div>

            {/* Edit Task Form */}
            {editingTask && (
                <div className="task-form edit-task-form">

                    <h2>Edit Task</h2>

                    <form onSubmit={handleSaveEdit}>

                        <input
                            type="text"
                            placeholder="Task Title"
                            value={editTitle}
                            onChange={(e) =>
                                setEditTitle(e.target.value)
                            }
                            required
                        />

                        <textarea
                            placeholder="Task Description"
                            value={editDescription}
                            onChange={(e) =>
                                setEditDescription(e.target.value)
                            }
                        />

                        <label>Priority</label>

                        <select
                            value={editPriority}
                            onChange={(e) =>
                                setEditPriority(e.target.value)
                            }
                        >
                            <option value="Low">Low</option>
                            <option value="Medium">Medium</option>
                            <option value="High">High</option>
                        </select>

                        <label>Due Date</label>

                        <input
                            type="date"
                            value={editDueDate}
                            onChange={(e) =>
                                setEditDueDate(e.target.value)
                            }
                        />

                        <label>Assigned Team Member</label>

                        <select
                            value={editAssignedTo}
                            onChange={(e) =>
                                setEditAssignedTo(e.target.value)
                            }
                        >
                            <option value="">Unassigned</option>

                            {teamMembers.map((member) => (
                                <option
                                    key={member._id}
                                    value={member._id}
                                >
                                    {member.name} ({member.email})
                                </option>
                            ))}
                        </select>

                        <div className="task-actions">

                            <button
                                type="submit"
                                className="primary-btn"
                                disabled={savingEdit}
                            >
                                {savingEdit ? "Saving..." : "Save Changes"}
                            </button>

                            <button
                                type="button"
                                className="cancel-edit-btn"
                                onClick={handleCancelEdit}
                            >
                                Cancel
                            </button>

                        </div>

                    </form>

                </div>
            )}

            {/* Search and Filters */}
            <div className="tasks-section">

                <h2>Kanban Board</h2>

                <div className="task-filters">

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
                        <option value="Low">Low Priority</option>
                        <option value="Medium">Medium Priority</option>
                        <option value="High">High Priority</option>
                    </select>

                </div>

                <div className="kanban-board">

                    {/* To Do Column */}
                    <div className="kanban-column">

                        <h3>
                            To Do (
                            {filteredTasks.filter(
                                (task) => task.status === "To Do"
                            ).length}
                            )
                        </h3>

                        {filteredTasks
                            .filter((task) => task.status === "To Do")
                            .map(renderTaskCard)}

                    </div>

                    {/* In Progress Column */}
                    <div className="kanban-column">

                        <h3>
                            In Progress (
                            {filteredTasks.filter(
                                (task) => task.status === "In Progress"
                            ).length}
                            )
                        </h3>

                        {filteredTasks
                            .filter(
                                (task) => task.status === "In Progress"
                            )
                            .map(renderTaskCard)}

                    </div>

                    {/* Completed Column */}
                    <div className="kanban-column">

                        <h3>
                            Completed (
                            {filteredTasks.filter(
                                (task) => task.status === "Completed"
                            ).length}
                            )
                        </h3>

                        {filteredTasks
                            .filter(
                                (task) => task.status === "Completed"
                            )
                            .map(renderTaskCard)}

                    </div>

                </div>

                {filteredTasks.length === 0 && (
                    <p className="no-tasks-message">
                        No matching tasks found.
                    </p>
                )}

            </div>

        </div>
    );
}

export default Tasks;
