
# Student Task Manager

A full-stack academic task management application built using the MERN stack. It helps students organize academic tasks, track deadlines, manage priorities, and monitor their progress.

Developed as part of the Software Developer Intern assessment for Frigga Cloud Private Limited.

## Features

- User registration, login, and logout
- JWT-based authentication
- Secure password hashing using bcrypt
- Create, view, edit, and delete tasks
- User-specific task management
- Task status management
- Task priority management
- Academic subject and deadline tracking
- Dashboard with task statistics
- Upcoming deadlines
- Task search, filtering, and sorting
- Frontend and backend input validation
- Duplicate request prevention
- Loading states and error handling
- Responsive user interface

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, JavaScript, HTML, CSS, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| Testing | Node.js built-in test runner |
| Code Quality | ESLint |
| Version Control | Git, GitHub |
| AI Development Tool | Code0 with GitHub Copilot |

## Application Architecture

The application follows a client-server architecture.

```text
React Frontend
      |
      | HTTP / REST API
      v
Node.js + Express.js
      |
      | Routes and Middleware
      v
Controllers
      |
      | Mongoose Models
      v
MongoDB Database
```

The frontend handles user interactions and communicates with the backend through REST APIs. The backend handles authentication, validation, business logic, and database operations.

Protected task operations are restricted to the authenticated user.

## Project Structure

```text
student-task-manager/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   └── Auth.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── tests/
│   │   ├── api.test.js
│   │   └── task.test.js
│   ├── .env.example
│   ├── server.js
│   └── package.json
├── .gitignore
├── CODE0_USAGE.md
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB local installation or MongoDB Atlas
- Git

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/shaikNoorahmad/student-task-manager.git
cd student-task-manager
```

### 2. Install backend dependencies

```bash
npm --prefix server install
```

### 3. Install frontend dependencies

```bash
npm --prefix client install
```

### 4. Configure environment variables

Create a `.env` file inside the `server` directory using `server/.env.example` as a reference.

Example configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/student_task_manager
JWT_SECRET=replace_with_a_secure_random_secret
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Ensure MongoDB is running before starting the backend.

Never commit actual environment secrets to GitHub.

### 5. Start the backend

From the project root:

```bash
npm --prefix server run dev
```

The backend runs on:

http://localhost:5000

### 6. Start the frontend

Open a separate terminal from the project root:

```bash
npm --prefix client run dev
```

Open the application at:

http://localhost:5173

## REST API Endpoints

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /api/auth/register | Register a student |
| POST | /api/auth/login | Authenticate a student |
| GET | /api/auth/me | Retrieve authenticated user profile |

### Task Management

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /api/tasks | Retrieve user tasks |
| POST | /api/tasks | Create a task |
| GET | /api/tasks/:id | Retrieve a specific task |
| PUT | /api/tasks/:id | Update a task |
| PATCH | /api/tasks/:id/status | Update task status |
| DELETE | /api/tasks/:id | Delete a task |

Protected endpoints require a valid JWT in the Authorization header.

## Application Usage

1. Register a new student account.
2. Log in using the registered credentials.
3. Create an academic task using the Add Task button.
4. Enter the task details, subject, priority, and deadline.
5. View task statistics on the dashboard.
6. Search, filter, or sort existing tasks.
7. Update task details or change the task status.
8. Delete completed or unwanted tasks.
9. Log out after completing your work.

## Automated Testing

The backend uses the Node.js built-in test runner.

Start the backend and MongoDB before running the tests. A separate test database is recommended because the tests create database records.

Run the following command from the project root:

```bash
npm --prefix server test
```

### Recorded Test Results

| Metric | Result |
| --- | --- |
| Total tests | 16 |
| Passed | 16 |
| Failed | 0 |
| Cancelled | 0 |
| Pass rate | 100% |

The tests cover authentication, unauthorized access, task CRUD operations, input validation, status updates, and selected user isolation scenarios.

## Frontend Verification

Run ESLint:

```bash
npm --prefix client run lint
```

Generate a production build:

```bash
npm --prefix client run build
```

Both commands completed successfully during local verification.

Automated frontend interaction tests are not included. Manual verification of the recent asynchronous request safeguards remains pending.

## Security Features

- Password hashing using bcrypt
- JWT authentication
- Protected API routes
- User-specific database operations
- Server-side input validation
- Environment-based secret management
- Password size validation

These features provide basic application security but do not represent a complete production security audit.

## Code0 Usage

Code0 was used for four development review activities:

1. Application architecture review
2. Security and authentication review
3. Code quality review
4. Automated test coverage review

Recommendations were evaluated and selected improvements were applied manually with AI assistance in VS Code.

The implementation plan, findings, independent verification results, and Code0 execution limitations are documented in:

[Code0 Usage Documentation](CODE0_USAGE.md)

## Known Limitations and Future Improvements

- Add automated frontend interaction tests.
- Expand backend validation and authorization tests.
- Improve test database isolation and cleanup.
- Add authentication rate limiting.
- Improve token management.
- Refactor larger frontend components.
- Improve date handling and sorting edge cases.
- Add deployment configuration.

## Developer

**Shaik Noor Ahmad**

Software Developer Intern Assessment

Frigga Cloud Private Limited

GitHub: https://github.com/shaikNoorahmad

## Conclusion

Student Task Manager demonstrates full-stack development using React, Node.js, Express.js, and MongoDB, including REST API development, authentication, database integration, validation, testing, and responsible AI-assisted development.
