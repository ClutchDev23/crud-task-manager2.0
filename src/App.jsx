import { useState } from "react";
import "./App.css";

const CATEGORIES = ["Personal", "Trabajo", "Estudio", "Salud", "Otro"];
const PRIORITIES = ["alta", "media", "baja"];
const FILTERS = ["Todas", "Pendientes", "Completadas"];

const PRIORITY_LABELS = { alta: "🔴 Alta", media: "🟡 Media", baja: "🟢 Baja" };
const CATEGORY_COLORS = {
  Personal: "#6366f1",
  Trabajo: "#0ea5e9",
  Estudio: "#f59e0b",
  Salud: "#10b981",
  Otro: "#8b5cf6",
};

function formatDate(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
}

function isOverdue(dateStr, done) {
  if (!dateStr || done) return false;
  return new Date(dateStr + "T00:00:00") < new Date(new Date().toDateString());
}

export default function App() {
  const [tasks, setTasks] = useState([
    {
      id: 1,
      text: "Preparar presentación de entrevista",
      category: "Trabajo",
      priority: "alta",
      deadline: new Date().toISOString().split("T")[0],
      done: false,
    },
  ]);

  const [form, setForm] = useState({
    text: "",
    category: "Personal",
    priority: "media",
    deadline: "",
  });

  const [filter, setFilter] = useState("Todas");
  const [filterCategory, setFilterCategory] = useState("Todas");
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [showForm, setShowForm] = useState(false);

  // CREAR
  const addTask = () => {
    if (!form.text.trim()) return;
    setTasks([
      ...tasks,
      { id: Date.now(), ...form, text: form.text.trim(), done: false },
    ]);
    setForm({ text: "", category: "Personal", priority: "media", deadline: "" });
    setShowForm(false);
  };

  // ELIMINAR
  const deleteTask = (id) => setTasks(tasks.filter((t) => t.id !== id));

  // COMPLETAR
  const toggleTask = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  // EDITAR
  const startEdit = (task) => {
    setEditId(task.id);
    setEditData({ text: task.text, category: task.category, priority: task.priority, deadline: task.deadline });
  };
  const saveEdit = () => {
    setTasks(tasks.map((t) => (t.id === editId ? { ...t, ...editData } : t)));
    setEditId(null);
  };
  const cancelEdit = () => setEditId(null);

  // FILTRAR
  const filtered = tasks.filter((t) => {
    const statusOk =
      filter === "Todas" ? true : filter === "Pendientes" ? !t.done : t.done;
    const catOk =
      filterCategory === "Todas" ? true : t.category === filterCategory;
    return statusOk && catOk;
  });

  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  const progress = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div className="app">
      {/* HEADER */}
      <header className="app-header">
        <div className="header-left">
          <h1 className="app-title">
            <span className="title-icon">✦</span> Task Manager
          </h1>
          <p className="app-subtitle">Organiza tu día con claridad</p>
        </div>
        <button className="btn-new" onClick={() => setShowForm(!showForm)}>
          {showForm ? "✕ Cancelar" : "+ Nueva tarea"}
        </button>
      </header>

      {/* PROGRESO */}
      <div className="progress-card">
        <div className="progress-info">
          <span className="progress-label">Progreso general</span>
          <span className="progress-count">
            {done} de {total} completadas
          </span>
        </div>
        <div className="progress-bar">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="progress-pct">{progress}%</span>
      </div>

      {/* FORMULARIO */}
      {showForm && (
        <div className="form-card">
          <h2 className="form-title">Nueva tarea</h2>
          <div className="form-grid">
            <div className="form-field full">
              <label>Descripción</label>
              <input
                className="input"
                placeholder="¿Qué necesitas hacer?"
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
              />
            </div>
            <div className="form-field">
              <label>Categoría</label>
              <select
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Prioridad</label>
              <select
                className="input"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label>Fecha límite</label>
              <input
                className="input"
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
              />
            </div>
          </div>
          <button className="btn-add" onClick={addTask}>
            Agregar tarea
          </button>
        </div>
      )}

      {/* FILTROS */}
      <div className="filters-row">
        <div className="filter-group">
          {FILTERS.map((f) => (
            <button
              key={f}
              className={`filter-btn ${filter === f ? "active" : ""}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div className="filter-group">
          <button
            className={`filter-btn ${filterCategory === "Todas" ? "active" : ""}`}
            onClick={() => setFilterCategory("Todas")}
          >
            Todas las categorías
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`filter-btn cat-btn ${filterCategory === c ? "active" : ""}`}
              style={filterCategory === c ? { background: CATEGORY_COLORS[c], color: "#fff", borderColor: CATEGORY_COLORS[c] } : {}}
              onClick={() => setFilterCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* LISTA */}
      <div className="tasks-list">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>No hay tareas aquí todavía</p>
          </div>
        ) : (
          filtered.map((task) => (
            <div
              key={task.id}
              className={`task-card ${task.done ? "task-done" : ""} ${
                isOverdue(task.deadline, task.done) ? "task-overdue" : ""
              } priority-${task.priority}`}
            >
              {editId === task.id ? (
                // MODO EDICIÓN
                <div className="edit-form">
                  <input
                    className="input"
                    value={editData.text}
                    onChange={(e) =>
                      setEditData({ ...editData, text: e.target.value })
                    }
                  />
                  <div className="edit-row">
                    <select
                      className="input"
                      value={editData.category}
                      onChange={(e) =>
                        setEditData({ ...editData, category: e.target.value })
                      }
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                    <select
                      className="input"
                      value={editData.priority}
                      onChange={(e) =>
                        setEditData({ ...editData, priority: e.target.value })
                      }
                    >
                      {PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {PRIORITY_LABELS[p]}
                        </option>
                      ))}
                    </select>
                    <input
                      className="input"
                      type="date"
                      value={editData.deadline}
                      onChange={(e) =>
                        setEditData({ ...editData, deadline: e.target.value })
                      }
                    />
                  </div>
                  <div className="edit-actions">
                    <button className="btn-save" onClick={saveEdit}>
                      Guardar
                    </button>
                    <button className="btn-cancel" onClick={cancelEdit}>
                      Cancelar
                    </button>
                  </div>
                </div>
              ) : (
                // MODO VISTA
                <div className="task-content">
                  <div className="task-left">
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                    />
                    <div className="task-info">
                      <span className="task-text">{task.text}</span>
                      <div className="task-meta">
                        <span
                          className="tag"
                          style={{
                            background: CATEGORY_COLORS[task.category] + "20",
                            color: CATEGORY_COLORS[task.category],
                            borderColor: CATEGORY_COLORS[task.category] + "40",
                          }}
                        >
                          {task.category}
                        </span>
                        <span className={`priority-tag priority-${task.priority}`}>
                          {PRIORITY_LABELS[task.priority]}
                        </span>
                        {task.deadline && (
                          <span
                            className={`deadline-tag ${
                              isOverdue(task.deadline, task.done)
                                ? "overdue"
                                : ""
                            }`}
                          >
                            📅 {formatDate(task.deadline)}
                            {isOverdue(task.deadline, task.done) && " · Vencida"}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="task-actions">
                    <button
                      className="icon-btn edit"
                      onClick={() => startEdit(task)}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      className="icon-btn delete"
                      onClick={() => deleteTask(task.id)}
                      title="Eliminar"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* FOOTER */}
      <footer className="app-footer">
        {tasks.filter((t) => !t.done).length} tarea(s) pendiente(s)
      </footer>
    </div>
  );
}