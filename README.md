# DevTask – Team Project & Task Management System

A full-stack MERN application designed to help teams organize projects, assign tasks, monitor progress, and manage deadlines through a centralized workspace.

## Overview

DevTask provides a simple workspace where users can create and manage projects, organize tasks, assign work to team members, and monitor project progress.

The application uses React for the frontend, Node.js and Express.js for REST APIs, and MongoDB for persistent data storage.

## Features

### Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.

### Project Management
- Create, view, update and delete projects.
- Manage project lifecycle: Planning, Active and Completed.
- Set project start dates and deadlines.
- Search and filter projects.
- View project completion progress.

### Task Management
- Create, update and delete tasks.
- Organize tasks using Kanban-style status columns.
- Task statuses: To Do, In Progress and Completed.
- Task priorities: Low, Medium and High.
- Assign tasks to team members.
- Set task due dates.
- Search and filter tasks.

### Team Management
- View registered team members.
- View individual task workloads.
- Track pending, in-progress, completed and overdue tasks.
- Monitor task completion percentages.

### Dashboard
- Project and task statistics.
- Overall task completion summary.
- Upcoming deadlines.
- Overdue project and task indicators.

## Screenshots

### Login Page
![DevTask Login](screenshots/login.png)

### Dashboard Overview
![DevTask Dashboard](screenshots/dashboard.png)

### Project Management
![DevTask Projects](screenshots/projects.png)

### Kanban Task Board
![DevTask Kanban Board](screenshots/kanban.png)

### Team Management
![DevTask Team Management](screenshots/team.png)

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite, React Router |
| Styling | CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Icons | Lucide React |
| Testing | Node.js Test Runner, Supertest, MongoDB Memory Server |
| Version Control | Git and GitHub |

## Application Architecture

```text
DevTask/
├── client/
│   └── src/
│       ├── assets/
│       ├── components/
│       │   └── ProtectedRoute.jsx
│       ├── pages/
│       │   ├── Login.jsx
│       │   ├── Register.jsx
│       │   ├── Dashboard.jsx
│       │   ├── Tasks.jsx
│       │   └── TeamMemberTasks.jsx
│       ├── services/
│       │   └── api.js
│       ├── App.jsx
│       ├── App.css
│       └── main.jsx
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── projects.png
│   ├── kanban.png
│   └── team.png
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git
- Visual Studio Code

### 1. Clone the repository

```bash
git clone https://github.com/samarth4969/DevTask.git
cd DevTask
```

### 2. Install frontend dependencies

```bash
cd client
npm install
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd server
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` directory.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_random_secret
```

Never commit your `.env` file or expose your database credentials.

### 5. Start the backend

From the `server` directory:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 6. Start the frontend

From the `client` directory:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Authenticate a user |

### Projects

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/projects` | Create project |
| GET | `/api/projects` | Get projects |
| GET | `/api/projects/:id/progress` | Get project progress |
| PUT | `/api/projects/:id` | Update project |
| DELETE | `/api/projects/:id` | Delete project |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/project/:projectId` | Get project tasks |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |

### Team

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/users` | Get team members and task statistics |

Protected endpoints require a JWT Bearer token in the Authorization header.

## Testing

Backend automated tests use Node.js Test Runner, Supertest and MongoDB Memory Server.

Run tests:

```bash
cd server
npm test
```

The current backend test suite has 27 passing tests across authentication, projects and tasks.

## AI-Assisted Development – CodeZero

CodeZero VS Code Extension was used as an AI development assistant during the development process.

Development activities are documented with the actual tasks performed, AI assistance, independent verification and outcomes.

### CodeZero Activity 1 – Repository Architecture Analysis

- **Task:** Analyse the complete MERN repository.
- **Purpose:** Understand frontend and backend architecture, API communication, MongoDB integration and JWT authentication.
- **Independent verification:** Compared the generated explanation with the actual source files.
- **Outcome:** Obtained an architecture overview and identified potential security and maintainability improvements.

Additional activities will be documented after they are performed and verified.

## Known Limitations

- JWT authentication currently uses browser local storage.
- No refresh-token mechanism is implemented.
- The application currently uses a development-oriented API configuration.
- Pagination and frontend automated tests are not yet implemented.

## Future Improvements

- Add role-based access control.
- Implement pagination.
- Add frontend automated testing.
- Improve centralized authentication error handling.
- Add production deployment configuration.

## Author

**Samarth Kalshetti**

B.E. Electronics and Telecommunication Engineering

GitHub: [samarth4969](https://github.com/samarth4969)

---

**Project:** DevTask – Team Project & Task Management System

**Built using:** MongoDB, Express.js, React.js and Node.js.