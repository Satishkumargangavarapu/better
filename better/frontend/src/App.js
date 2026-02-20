import React, { useEffect, useState } from 'react';
import './App.css';

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/tasks')
      .then(res => res.json())
      .then(data => {
        setTasks(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  function addTask(e) {
    e.preventDefault();
    fetch('http://localhost:5000/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    })
      .then(res => res.json())
      .then(newTask => setTasks(prev => [...prev, newTask]))
      .catch(err => console.error(err));
    setTitle('');
  }

  function toggleComplete(id) {
    const task = tasks.find(t => t.id === id);
    fetch(`http://localhost:5000/tasks/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: !task.completed })
    })
      .then(res => res.json())
      .then(updated => setTasks(prev => prev.map(t => t.id === id ? updated : t)))
      .catch(err => console.error(err));
  }

  function removeTask(id) {
    fetch(`http://localhost:5000/tasks/${id}`, { method: 'DELETE' })
      .then(() => setTasks(prev => prev.filter(t => t.id !== id)))
      .catch(err => console.error(err));
  }

  return (
    <div className="container">
      <div className="header">
        <h1>📝 Task Manager</h1>
        <p className="subtitle">Stay organized and productive</p>
      </div>
      <form className="add-form" onSubmit={addTask}>
        <input
          className="task-input"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Add a new task..."
          required
        />
        <button className="add-btn" type="submit">Add</button>
      </form>
      {loading ? (
        <div className="loading">Loading tasks...</div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">No tasks yet. Add one to get started! ✨</div>
      ) : (
        <ul className="task-list">
          {tasks.map(t => (
            <li key={t.id} className={`task-item ${t.completed ? 'completed' : ''}`}>
              <input
                className="task-checkbox"
                type="checkbox"
                checked={t.completed}
                onChange={() => toggleComplete(t.id)}
              />
              <span className="task-title">{t.title}</span>
              <button className="delete-btn" onClick={() => removeTask(t.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
