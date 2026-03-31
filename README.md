# Task Manager - React + Node.js

A full-stack task management app built with **React** (frontend) and **Node.js + Express + SQLite** (backend). Features include CRUD operations, filtering, sorting, search, priority levels, and status tracking.

![React](https://img.shields.io/badge/React-18-blue?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-green?logo=node.js)
![SQLite](https://img.shields.io/badge/SQLite-Database-orange?logo=sqlite)

## Features

- Create, edit, delete tasks with full CRUD
- Priority levels (High, Medium, Low) with color coding
- Status tracking (To Do, In Progress, Done)
- Search tasks by title or description
- Sort by newest, oldest, priority, or due date
- Filter by status
- Dashboard stats (total, todo, in progress, done)
- Responsive dark-themed UI
- RESTful API with Express.js
- SQLite database with better-sqlite3

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, CSS3, ES6+ |
| Backend | Node.js, Express.js |
| Database | SQLite (better-sqlite3) |
| API | RESTful JSON API |

## How to Run

```bash
# Backend
cd backend
npm install
npm start

# Frontend (new terminal)
cd frontend
npm install
npm start
```

Backend runs on `http://localhost:5005`, Frontend on `http://localhost:3000`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/tasks | List tasks (filter, sort, search) |
| GET | /api/tasks/stats | Dashboard statistics |
| POST | /api/tasks | Create task |
| PUT | /api/tasks/:id | Update task |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/categories | List categories |

## Author

**Muhammad Saboor** - [GitHub](https://github.com/saboor123-123)
