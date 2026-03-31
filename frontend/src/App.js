import React, { useState, useEffect } from "react";
import "./App.css";

const API = "http://localhost:5005/api";

function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({});
  const [filter, setFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", priority: "medium", status: "todo", due_date: "" });

  useEffect(() => {
    fetchTasks();
    fetchStats();
  }, [filter, sortBy, search]);

  const fetchTasks = async () => {
    try {
      let url = `${API}/tasks?sort=${sortBy}`;
      if (filter !== "all") url += `&status=${filter}`;
      if (search) url += `&search=${search}`;
      const res = await fetch(url);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Failed to fetch tasks:", err);
    }
  };

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API}/tasks/stats`);
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch stats:", err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    try {
      if (editingTask) {
        await fetch(`${API}/tasks/${editingTask.id}`, {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
        });
      } else {
        await fetch(`${API}/tasks`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form),
        });
      }
      setShowModal(false);
      setEditingTask(null);
      setForm({ title: "", description: "", priority: "medium", status: "todo", due_date: "" });
      fetchTasks();
      fetchStats();
    } catch (err) { console.error("Failed to save:", err); }
  };

  const deleteTask = async (id) => {
    await fetch(`${API}/tasks/${id}`, { method: "DELETE" });
    fetchTasks(); fetchStats();
  };

  const updateStatus = async (id, newStatus) => {
    await fetch(`${API}/tasks/${id}`, {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: newStatus }),
    });
    fetchTasks(); fetchStats();
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({ title: task.title, description: task.description, priority: task.priority, status: task.status, due_date: task.due_date || "" });
    setShowModal(true);
  };

  const openNew = () => {
    setEditingTask(null);
    setForm({ title: "", description: "", priority: "medium", status: "todo", due_date: "" });
    setShowModal(true);
  };

  const priorityColors = { high: "#ef4444", medium: "#f59e0b", low: "#22c55e" };
  const statusIcons = { todo: "\u25CB", in_progress: "\u25D0", done: "\u25CF" };

  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div><h1>Task Manager</h1><p>Organize your work and life</p></div>
          <button className="btn btn-primary" onClick={openNew}>+ New Task</button>
        </div>
      </header>

      <main className="container">
        <div className="stats-grid">
          <div className="stat-card"><span className="stat-label">Total</span><span className="stat-value">{stats.total || 0}</span></div>
          <div className="stat-card"><span className="stat-label">To Do</span><span className="stat-value todo">{stats.todo || 0}</span></div>
          <div className="stat-card"><span className="stat-label">In Progress</span><span className="stat-value progress">{stats.in_progress || 0}</span></div>
          <div className="stat-card"><span className="stat-label">Done</span><span className="stat-value done-val">{stats.done || 0}</span></div>
        </div>

        <div className="filters">
          <div className="filter-group">
            {["all", "todo", "in_progress", "done"].map((f) => (
              <button key={f} className={`filter-btn ${filter === f ? "active" : ""}`} onClick={() => setFilter(f)}>
                {f === "all" ? "All" : f === "in_progress" ? "In Progress" : f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          <div className="filter-right">
            <input type="text" className="search-input" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select className="sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
              <option value="priority">Priority</option>
              <option value="due_date">Due Date</option>
            </select>
          </div>
        </div>

        <div className="task-list">
          {tasks.length === 0 ? (
            <div className="empty-state"><p>No tasks found. Create your first task!</p></div>
          ) : (
            tasks.map((task) => (
              <div key={task.id} className={`task-card ${task.status}`}>
                <div className="task-left">
                  <button className="status-toggle"
                    onClick={() => updateStatus(task.id, task.status === "todo" ? "in_progress" : task.status === "in_progress" ? "done" : "todo")}
                    title="Toggle status">
                    <span style={{ color: task.status === "done" ? "#22c55e" : task.status === "in_progress" ? "#3b82f6" : "#64748b", fontSize: "1.4rem" }}>
                      {statusIcons[task.status]}
                    </span>
                  </button>
                  <div className="task-info">
                    <h3 className={task.status === "done" ? "completed" : ""}>{task.title}</h3>
                    {task.description && <p className="task-desc">{task.description}</p>}
                    <div className="task-meta">
                      <span className="priority-badge" style={{ background: priorityColors[task.priority] + "20", color: priorityColors[task.priority] }}>{task.priority}</span>
                      {task.due_date && <span className="due-date">Due: {task.due_date}</span>}
                    </div>
                  </div>
                </div>
                <div className="task-actions">
                  <button className="btn-icon" onClick={() => openEdit(task)} title="Edit">&#9998;</button>
                  <button className="btn-icon delete" onClick={() => deleteTask(task.id)} title="Delete">&#10005;</button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? "Edit Task" : "New Task"}</h2>
              <button className="btn-close" onClick={() => setShowModal(false)}>&#10005;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Title</label>
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What needs to be done?" required autoFocus />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add details..." rows={3} />
              </div>
              <div className="form-row">
                <div className="form-group"><label>Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                    <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
                  </select>
                </div>
                <div className="form-group"><label>Status</label>
                  <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="todo">To Do</option><option value="in_progress">In Progress</option><option value="done">Done</option>
                  </select>
                </div>
                <div className="form-group"><label>Due Date</label>
                  <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-full">{editingTask ? "Save Changes" : "Create Task"}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
