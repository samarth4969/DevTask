# DevTask – Team Project & Task Management System

A full-stack MERN application designed to help teams organize projects, assign tasks, monitor progress, and manage deadlines through a centralized workspace.

## Overview

DevTask provides a centralized workspace where users can create and manage projects, organize tasks, assign work to team members, and monitor project progress.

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

Open another terminal from the project root:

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

Run the tests:

```bash
cd server
npm test
```

### Test Results

The backend test suite contains 27 passing tests.

| Test Category | Tests Passed |
|---|---:|
| Authentication | 8 |
| Project Management | 8 |
| Task Management | 11 |
| **Total** | **27** |

All 27 tests passed with zero failures in the latest test run.

## AI-Assisted Development – CodeZero

The CodeZero VS Code extension was used as an AI development assistant during the development process. It assisted with repository understanding, code quality review, backend API analysis, test coverage evaluation and frontend review.

All suggestions were reviewed against the actual source code. The following activities document the AI-assisted development workflow.

### CodeZero Activity 1 – Repository Architecture Analysis

- **Task:** Analyse the complete MERN repository.
- **Purpose:** Understand frontend and backend architecture, API communication, MongoDB integration and JWT authentication.
- **AI assistance:** CodeZero analysed the repository structure and explained the responsibilities of important frontend and backend files.
- **Independent verification:** Compared the generated explanation with the actual source files.
- **Outcome:** Obtained an architecture overview and identified potential security and maintainability improvements.

### CodeZero Activity 2 – Code Quality and Security Review

- **Task:** Review the DevTask application for security vulnerabilities, code quality, validation, error handling and maintainability.
- **Purpose:** Identify potential weaknesses in the MERN application and understand areas requiring improvement.
- **AI assistance:** CodeZero analysed the frontend and backend source code and generated a prioritized list of findings.
- **Independent verification:** Reviewed the reported file locations and compared findings with the actual implementation.
- **Outcome:** Identified potential security improvements, authentication concerns, duplicated validation logic, inconsistent error handling and opportunities for better code organization.
- **Implementation status:** Findings were documented for further review. Recommendations were not automatically applied.

### CodeZero Activity 3 – Backend API Testing and Debugging Review

- **Task:** Review backend API routes, controllers, authentication middleware, database operations and existing automated tests.
- **Purpose:** Identify potential API failures, validation gaps, authentication weaknesses and missing test coverage.
- **AI assistance:** CodeZero analysed backend implementation and suggested improvements and additional test cases for authentication, projects, tasks and database operations.
- **Independent verification:** Compared reported file paths and code references with the existing implementation and reviewed the suggested test scenarios.
- **Outcome:** Identified opportunities to improve duplicate-email handling, API validation, authentication, pagination, error handling and automated test coverage.
- **Implementation status:** Findings and suggested improvements were documented for further review. No files were automatically modified.

### CodeZero Activity 4 – Backend Test Coverage and Edge-Case Validation

- **Task:** Review existing backend test cases and identify missing test scenarios across authentication, project management, task management and team member APIs.
- **Purpose:** Improve test coverage and identify potential failures in edge cases and unusual user workflows.
- **AI assistance:** CodeZero analysed existing test files and corresponding controllers, then suggested additional test cases with expected HTTP status codes and explanations.
- **Independent verification:** Compared suggested test scenarios with existing test cases and reviewed relevant backend routes and controller logic.
- **Outcome:** Identified missing test coverage for concurrent duplicate registration, invalid MongoDB ObjectIds, cross-user resource access, non-existent resources, deadline boundary conditions and team member statistics.
- **Implementation status:** Test improvement recommendations were documented. Suggested tests have not yet been implemented or executed.

### CodeZero Activity 5 – Frontend Code Review and UI Error Handling

- **Task:** Review the React frontend for component structure, API communication, authentication handling, form validation, loading states and user experience.
- **Purpose:** Identify frontend bugs, improve maintainability and understand potential performance and usability issues.
- **AI assistance:** CodeZero analysed the React components, API service, protected routes and CSS files, generating a prioritized list of frontend improvement suggestions.
- **Independent verification:** Compared the reported file locations and code references with the actual frontend implementation.
- **Outcome:** Identified potential improvements involving API error handling, token validation, API request optimization, environment configuration, reusable date utilities, form validation and consistent error messages.
- **Implementation status:** Findings were documented for further review. Recommendations were not automatically applied.

## Known Limitations

- JWT authentication currently uses browser local storage.
- No refresh-token mechanism is implemented.
- The application currently uses a development-oriented API configuration.
- Pagination and frontend automated tests are not yet implemented.
- Role-based access control requires further implementation.

## Future Improvements

- Implement role-based access control.
- Add pagination for projects and tasks.
- Add frontend automated testing.
- Improve centralized authentication and error handling.
- Move authentication to secure HttpOnly cookies.
- Add production deployment configuration.
- Improve application security with rate limiting and security headers.

## Author

**Samarth Kalshetti**

B.E. Electronics and Telecommunication Engineering

GitHub: [samarth4969](https://github.com/samarth4969)

---

**Project:** DevTask – Team Project & Task Management System

**Built using:** MongoDB, Express.js, React.js and Node.js.