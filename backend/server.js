const express = require("express");
const cors = require("cors");
const initSqlJs = require("sql.js");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const DB_PATH = path.join(__dirname, "tasks.db");
let db;

async function initDB() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      priority TEXT DEFAULT 'medium',
      status TEXT DEFAULT 'todo',
      due_date TEXT,
      created_at DATETIME DEFAULT (datetime('now')),
      updated_at DATETIME DEFAULT (datetime('now'))
    )
  `);

  // Seed sample tasks if empty
  const count = db.exec("SELECT COUNT(*) as count FROM tasks")[0].values[0][0];
  if (count === 0) {
    const samples = [
      ["Build React portfolio project", "Create a task manager app with React and Node.js", "high", "in_progress", "2026-04-05"],
      ["Apply to 10 jobs on Seek", "Search for Junior Developer and Data Analyst roles", "high", "todo", "2026-04-01"],
      ["Complete DataAnnotation assessment", "Finish the coding assessment for remote work", "high", "todo", "2026-04-02"],
      ["Update LinkedIn profile", "Add projects, skills, and about section", "medium", "done", "2026-03-31"],
      ["Learn React hooks", "Study useState, useEffect, and useContext", "medium", "in_progress", "2026-04-07"],
      ["Set up Fiverr gigs", "Create 3 gigs for data analysis, Excel, and Python", "medium", "done", "2026-03-31"],
      ["Review Python basics", "Go through data structures and algorithms", "low", "todo", "2026-04-10"],
      ["Grocery shopping", "Buy milk, eggs, bread, and coffee", "low", "todo", "2026-04-01"],
    ];
    samples.forEach(([title, desc, priority, status, due]) => {
      db.run("INSERT INTO tasks (title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?)",
        [title, desc, priority, status, due]);
    });
    saveDB();
  }
}

function saveDB() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function query(sql, params = []) {
  const stmt = db.prepare(sql);
  if (params.length) stmt.bind(params);
  const results = [];
  while (stmt.step()) results.push(stmt.getAsObject());
  stmt.free();
  return results;
}

// Get all tasks
app.get("/api/tasks", (req, res) => {
  const { status, priority, search, sort } = req.query;
  let sql = "SELECT * FROM tasks WHERE 1=1";
  const params = [];

  if (status) { sql += " AND status = ?"; params.push(status); }
  if (priority) { sql += " AND priority = ?"; params.push(priority); }
  if (search) { sql += " AND (title LIKE ? OR description LIKE ?)"; params.push(`%${search}%`, `%${search}%`); }

  const sortMap = {
    newest: "created_at DESC", oldest: "created_at ASC",
    priority: "CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END",
    due_date: "due_date ASC",
  };
  sql += ` ORDER BY ${sortMap[sort] || "created_at DESC"}`;

  res.json(query(sql, params));
});

// Stats
app.get("/api/tasks/stats", (req, res) => {
  const get = (sql) => db.exec(sql)[0].values[0][0];
  res.json({
    total: get("SELECT COUNT(*) FROM tasks"),
    todo: get("SELECT COUNT(*) FROM tasks WHERE status='todo'"),
    in_progress: get("SELECT COUNT(*) FROM tasks WHERE status='in_progress'"),
    done: get("SELECT COUNT(*) FROM tasks WHERE status='done'"),
  });
});

// Create
app.post("/api/tasks", (req, res) => {
  const { title, description, priority, status, due_date } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });
  db.run("INSERT INTO tasks (title, description, priority, status, due_date) VALUES (?, ?, ?, ?, ?)",
    [title, description || "", priority || "medium", status || "todo", due_date || null]);
  saveDB();
  const id = db.exec("SELECT last_insert_rowid()")[0].values[0][0];
  res.status(201).json(query("SELECT * FROM tasks WHERE id = ?", [id])[0]);
});

// Update
app.put("/api/tasks/:id", (req, res) => {
  const { id } = req.params;
  const existing = query("SELECT * FROM tasks WHERE id = ?", [Number(id)]);
  if (!existing.length) return res.status(404).json({ error: "Not found" });
  const task = existing[0];
  const { title, description, priority, status, due_date } = req.body;
  db.run("UPDATE tasks SET title=?, description=?, priority=?, status=?, due_date=?, updated_at=datetime('now') WHERE id=?",
    [title || task.title, description !== undefined ? description : task.description,
     priority || task.priority, status || task.status,
     due_date !== undefined ? due_date : task.due_date, Number(id)]);
  saveDB();
  res.json(query("SELECT * FROM tasks WHERE id = ?", [Number(id)])[0]);
});

// Delete
app.delete("/api/tasks/:id", (req, res) => {
  db.run("DELETE FROM tasks WHERE id = ?", [Number(req.params.id)]);
  saveDB();
  res.json({ message: "Deleted" });
});

// Start
const PORT = 5005;
initDB().then(() => {
  app.listen(PORT, () => console.log(`Task Manager API running on http://localhost:${PORT}`));
});
