
# DevTrack

### Developer Issue & Task Management System

**Build better. Track smarter.**

![Version](https://img.shields.io/badge/Version-1.0.0-C2410C)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-Frontend-3178C6)
![Node.js](https://img.shields.io/badge/Node.js-Backend-339933)
![Express](https://img.shields.io/badge/Express.js-REST_API-000000)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248)
![Tests](https://img.shields.io/badge/Unit_Tests-64_Passed-success)

## Overview

DevTrack is a full-stack Developer Issue and Task Management
System built using the MERN stack.

It provides developers with a centralized workspace to organize
bugs, tasks and feature requests, track development progress,
manage priorities and monitor project activity through an
interactive dashboard.

This project was developed as part of the Frigga Cloud Software
Developer Internship technical assessment.

## Problem Statement

Developers often manage tasks, bugs and feature requests across
multiple tools, spreadsheets and notes. This fragmentation makes
it difficult to track priorities, deadlines and development progress.

DevTrack addresses this problem by providing a unified, secure
and responsive issue management workspace.

## Key Features

### Authentication and Security

- User registration and login
- Secure password hashing using bcrypt
- MongoDB-backed session management
- HTTP-only session cookies
- CSRF protection
- Authentication rate limiting
- Protected application routes
- Secure post-login redirection
- User-specific data isolation
- Session persistence and logout

### Dashboard

- Total issue statistics
- To-do, in-progress and completed issue counts
- Overdue and upcoming issue tracking
- Completion rate visualization
- Issue status progress charts
- Issue distribution charts
- Recent issue activity
- Animated statistics and visualizations
- Reduced-motion accessibility support

### Issue Management

- Create, view, edit and delete issues
- Bug, Task and Feature categories
- Low, Medium, High and Critical priorities
- To-do, In Progress and Done statuses
- Due date management
- Full-text search
- Advanced filtering
- Sorting and pagination
- Delete confirmation
- Input validation and error handling

### User Experience

- Responsive desktop, tablet and mobile layouts
- White and burnt-orange design system
- Reusable UI components
- Loading and empty states
- API error recovery
- Keyboard navigation
- Accessible form labels and feedback

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, TypeScript |
| Styling | Tailwind CSS |
| Build Tool | Vite |
| Routing | React Router |
| HTTP Client | Axios |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| ODM | Mongoose |
| Validation | Zod |
| Authentication | Express Session, bcrypt |
| Session Storage | connect-mongo |
| Security | Helmet, CORS, CSRF, Express Rate Limit |
| Testing | Node.js Test Runner, Supertest |
| Code Quality | TypeScript, Oxlint |
| Version Control | Git, GitHub |
| AI Development Tool | Code0 |

## System Architecture

```mermaid
flowchart TD
    A[React and TypeScript Frontend]
    B[Axios API Client]
    C[Express REST API]
    D[Security and Validation Middleware]
    E[Controllers]
    F[Service Layer]
    G[Mongoose Models]
    H[(MongoDB Atlas)]
    I[MongoDB Session Store]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    D --> I
    I --> H
```

The application follows a modular architecture with separation
of concerns between the presentation, API, business logic and
database layers.

## Project Structure

```text
DevTrack/
├── backend/
│   ├── integration/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── types/
│   │   └── utils/
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── docs/
│   ├── screenshots/
│   └── code0-activities.md
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 22.12.0 or later
- npm
- Git
- MongoDB Atlas account or local MongoDB installation

Development and testing were performed using Node.js 26.15.0
and npm 11.21.3. The declared minimum Node.js version has not
been independently tested.

### 1. Clone the Repository

```bash
git clone https://github.com/bocharesanchit2-alt/DevTrack.git
cd DevTrack
```

### 2. Backend Setup

```bash
cd backend
npm ci
cp .env.example .env
```

Configure the backend `.env` file:

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_connection_string
SESSION_SECRET=your_generated_session_secret
SESSION_MAX_AGE_MS=86400000
```

Generate a secure session secret:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the generated value into `SESSION_SECRET`.

The application uses the `devtrack_db` database. Ensure your
MongoDB user has the appropriate database permissions.

For MongoDB Atlas, configure Network Access to allow your
development machine to connect.

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/api/v1/health
```

### 3. Frontend Setup

Open a separate terminal from the project root:

```bash
cd frontend
npm ci
cp .env.example .env
```

Configure the frontend environment:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

Start the frontend:

```bash
npm run dev
```

Open the application:

```text
http://localhost:5173
```

Register an account and sign in to access your workspace.

## API Documentation

Base URL:

```text
http://localhost:5000/api/v1
```

### Authentication API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /health | API health check |
| GET | /auth/csrf | Obtain CSRF token |
| POST | /auth/register | Register a user |
| POST | /auth/login | Authenticate a user |
| GET | /auth/me | Get current user |
| POST | /auth/logout | Destroy user session |

### Issue Management API

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | /issues | Create an issue |
| GET | /issues | List user-owned issues |
| GET | /issues/:issueId | Retrieve an issue |
| PATCH | /issues/:issueId | Update an issue |
| DELETE | /issues/:issueId | Delete an issue |

### Dashboard API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | /dashboard/stats | Retrieve workspace statistics |

Protected endpoints require an authenticated session.

State-changing requests require a valid CSRF token supplied
through the `X-CSRF-Token` header. API clients must preserve
session cookies and use the updated CSRF token after login.

### Example Issue Payload

```json
{
  "title": "Fix mobile navigation",
  "description": "Resolve navigation layout on smaller screens.",
  "type": "bug",
  "status": "todo",
  "priority": "high",
  "dueDate": "2027-01-15T00:00:00.000Z"
}
```

### Supported Query Parameters

| Parameter | Purpose |
| --- | --- |
| q | Full-text search |
| type | Filter issue category |
| status | Filter issue status |
| priority | Filter priority |
| dueDateFrom | Minimum due date |
| dueDateTo | Maximum due date |
| page | Page number |
| limit | Page size |
| sortBy | Sorting field |
| order | Ascending or descending order |

## Database Design

### User

- Name
- Email
- Password hash
- Creation timestamp
- Update timestamp

### Issue

- Title
- Description
- Type
- Status
- Priority
- Due date
- Owner reference
- Creation timestamp
- Update timestamp

### Session

MongoDB-backed session storage manages authenticated sessions
and their expiration.

Issue operations are scoped to the authenticated user.
Database indexes support ownership-based queries, search
and filtering.

## Security Implementation

- Password hashing with bcrypt
- Server-side session authentication
- HTTP-only cookies
- Secure cookies in production mode
- Session regeneration after login
- CSRF token validation
- Origin validation
- Authentication rate limiting
- Strict request validation using Zod
- User-scoped database queries
- Protection against client-controlled ownership
- Security headers using Helmet
- Environment-based credential configuration
- Restricted internal login redirects

Real environment files, credentials and generated dependency
directories are excluded from version control.

## Testing and Quality Assurance

### Backend Unit Tests

```bash
cd backend
npm test
```

### Backend Integration Tests

Keep the backend API running on port 5000.

From a separate terminal:

```bash
cd backend
npm run test:integration
npm run test:issues
```

Important: Backend tests require appropriate environment
configuration. Integration tests create and delete temporary
records in the configured MongoDB database.

Use a development or test database. Never run these tests
against a production database.

### Frontend Verification

```bash
cd frontend
npm run build
npm run lint
npm audit
```

### Backend Dependency Audit

```bash
cd backend
npm audit
```

### Final Verification Results

| Verification | Result |
| --- | --- |
| Backend unit tests | 64/64 passed |
| Authentication integration test | Passed |
| Issue integration assertions | 54/54 passed |
| Login redirect assertions | 20/20 passed |
| Manual browser redirect checks | 8/8 passed |
| Frontend TypeScript compilation | Passed |
| Frontend production build | Passed |
| Frontend lint warnings | 0 |
| Frontend lint errors | 0 |
| Backend dependency vulnerabilities | 0 reported |
| Frontend dependency vulnerabilities | 0 reported |
| Backend clean installation | Passed |
| Frontend clean installation | Passed |

Additional manual verification covered authentication,
responsive layouts, dashboard analytics, issue CRUD,
search, filtering, pagination, keyboard navigation and
API error recovery.

The redirect assertions were executed separately and are
not yet included in a persistent automated test suite.

Audit results reflect the dependency versions and advisory
database available at the time of testing.

## Code0 Development Activities

Code0 was used to support architecture planning, implementation
review, security evaluation and testing.

Five activities were documented:

1. Application Architecture Planning
2. MongoDB Integration and Server Lifecycle
3. Authentication and Security Architecture
4. Secure Issue Management Architecture
5. Final Code Quality, Security and Testing Review

AI-generated recommendations were evaluated before implementation.
Selected changes were independently verified through testing,
compilation, linting and manual application checks.

Detailed documentation:

[Code0 Activities](docs/code0-activities.md)

## Design System

DevTrack uses a white and burnt-orange visual identity.

| Design Token | Color |
| --- | --- |
| Primary | #C2410C |
| Accent | #EA580C |
| Primary Hover | #9A3412 |
| Background | #FFFFFF |
| Surface | #FAFAF9 |
| Primary Text | #171717 |
| Secondary Text | #78716C |
| Border | #E7E5E4 |
| Soft Orange | #FFF7ED |

## Screenshots

### Dashboard

Monitor development progress, issue statistics, completion rates
and recent activity through an interactive dashboard.

![DevTrack Dashboard](docs/screenshots/dashboard.png)

### Authentication

Secure registration and session-based authentication.

| Login | Registration |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Registration](docs/screenshots/register.png) |

### Issue Management

Manage bugs, tasks and feature requests from a centralized workspace.

![All Issues](docs/screenshots/issues.png)

### Create and Edit Issues

Create new issues and update existing issues with priorities,
statuses, descriptions and due dates.

| Create Issue | Edit Issue |
| --- | --- |
| ![Create Issue](docs/screenshots/create-issue.png) | ![Edit Issue](docs/screenshots/edit-issue.png) |

### Advanced Search and Filters

Search, filter, sort and organize issues efficiently.

![Search and Filters](docs/screenshots/filters.png)

### Mobile Responsive Design

DevTrack provides a responsive experience across desktop,
tablet and mobile devices.

| Mobile Dashboard | Mobile Issues |
| --- | --- |
| <img src="docs/screenshots/mobile-dashboard.png" width="300" alt="Mobile Dashboard"> | <img src="docs/screenshots/mobile-issues.png" width="300" alt="Mobile Issues"> |


## Future Improvements

- Automated frontend component and end-to-end tests
- Isolated integration test database
- Persistent redirect utility test suite
- Team-based project collaboration
- Issue comments and activity history
- Notifications and reminders
- Advanced reporting
- Cursor-based pagination for larger datasets
- Production deployment and proxy configuration
- Continuous integration and deployment

## Current Limitations

DevTrack is an assessment application verified in a local
development environment.

Production deployment, large-scale performance testing,
comprehensive accessibility certification and independent
security auditing remain outside the current scope.

## Author

**Sanchit Sharad Bochare**

Aspiring AI Engineer | Full-Stack Developer

- GitHub: https://github.com/bocharesanchit2-alt
- LinkedIn: https://linkedin.com/in/sanchit-bochare-b6624a264

## Assessment

Frigga Cloud — Software Developer Internship Technical Assessment

## License

UNLICENSED. This repository is provided for assessment and
review purposes. No open-source license has been granted.

---

**DevTrack — Build better. Track smarter.**
