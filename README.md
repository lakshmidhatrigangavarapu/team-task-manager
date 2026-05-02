# Team Task Manager

A full-stack web application for team project and task management with role-based access control.

## Features

- **Authentication**: Signup/Login with JWT tokens
- **Project Management**: Create projects, add team members
- **Task Management**: Create, assign, and track tasks with status (TODO, IN_PROGRESS, DONE)
- **Dashboard**: Overview of tasks, status breakdown, overdue tracking
- **Role-Based Access**: Admin and Member roles with appropriate permissions

## Tech Stack

- **Backend**: Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA
- **Database**: PostgreSQL (application runtime), H2 (tests)
- **Authentication**: JWT (JSON Web Tokens)
- **Frontend**: React 18 (CDN, UMD) + Material UI 5 + Babel Standalone + Chart.js 4
- **API Docs**: Swagger UI (SpringDoc OpenAPI)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/dashboard` | Get dashboard data |
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/{id}` | Get project details |
| PUT | `/api/projects/{id}` | Update project |
| DELETE | `/api/projects/{id}` | Delete project |
| POST | `/api/projects/{id}/members/{userId}` | Add member |
| GET | `/api/tasks/my` | Get my tasks |
| GET | `/api/tasks/project/{id}` | Get tasks by project |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/{id}` | Update task |
| PATCH | `/api/tasks/{id}/status` | Update task status |
| DELETE | `/api/tasks/{id}` | Delete task |
| GET | `/api/users` | List all users |

## Running Locally

### Prerequisites
- Java 21
- Maven (or use the included wrapper `./mvnw`)

### Steps

```bash
cd team-task-manager
./mvnw spring-boot:run
```

The app runs at `http://localhost:8080`.

By default, the app uses PostgreSQL from `application.yaml`:
- URL: `jdbc:postgresql://localhost:5432/taskmanagerdb`
- Username: `postgres`
- Password: `quadrix_pass`

## Deployment (Railway)

### Environment Variables to set on Railway:

| Variable | Value |
|----------|-------|
| `DATABASE_URL` | `jdbc:postgresql://<host>:<port>/<db>` |
| `DATABASE_USERNAME` | Your PostgreSQL username |
| `DATABASE_PASSWORD` | Your PostgreSQL password |
| `JWT_SECRET` | Base64-encoded secret key (min 256 bits) |
| `JWT_EXPIRATION` | `86400000` (24 hours) |
| `PORT` | `8080` |

### Deploy Steps:
1. Push code to GitHub
2. Create new project on [Railway](https://railway.app)
3. Add PostgreSQL database service
4. Connect your GitHub repo
5. Set environment variables
6. Deploy!

## Live URL

team-task-manager-production-cfa2.up.railway.app

