import React, { useState, useEffect } from 'react';
import './App.css';

// Импортируем картинки
import buildIcon from './assets/img/build.png';
import deleteIcon from './assets/img/delete.png';
import descriptionIcon from './assets/img/description.png';
import shapeIcon from './assets/img/Shape.png';

function App() {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');

  // Загрузка задач из localStorage при инициализации
  useEffect(() => {
    const savedTasks = localStorage.getItem('dailyPlannerTasks');
    if (savedTasks) {
      setTasks(JSON.parse(savedTasks));
    }
  }, []);

  // Сохранение задач в localStorage при изменении
  useEffect(() => {
    localStorage.setItem('dailyPlannerTasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (newTask.trim()) {
      const task = {
        id: Date.now(),
        text: newTask,
        completed: false,
        createdAt: new Date().toISOString(),
        priority: 'medium'
      };
      setTasks([...tasks, task]);
      setNewTask('');
    }
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = (id) => {
    if (editText.trim()) {
      setTasks(tasks.map(task =>
        task.id === id ? { ...task, text: editText } : task
      ));
      setEditingId(null);
      setEditText('');
    }
  };

  const setPriority = (id, priority) => {
    setTasks(tasks.map(task =>
      task.id === id ? { ...task, priority } : task
    ));
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  const stats = {
    total: tasks.length,
    completed: tasks.filter(t => t.completed).length,
    active: tasks.filter(t => !t.completed).length
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return '#ff8a8a';
      case 'medium': return '#ffb6c1';
      case 'low': return '#ffd1dc';
      default: return '#ffb6c1';
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          Ежедневник
        </h1>
        <div className="date-display">
          {new Date().toLocaleDateString('ru-RU', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </div>
      </header>

      <div className="stats-container">
        <div className="stat-card">
          <span className="stat-value">{stats.total}</span>
          <span className="stat-label">Всего задач</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.active}</span>
          <span className="stat-label">Активных</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.completed}</span>
          <span className="stat-label">Выполнено</span>
        </div>
      </div>

      <form className="add-task-form" onSubmit={addTask}>
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Что нужно сделать?"
          className="task-input"
        />
        <button type="submit" className="add-button">
          Добавить
        </button>
      </form>

      <div className="filter-container">
        <button 
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          Все
        </button>
        <button 
          className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
          onClick={() => setFilter('active')}
        >
          Активные
        </button>
        <button 
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          Выполненные
        </button>
      </div>

      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="empty-state">
            <img src={shapeIcon} alt="Нет задач" className="empty-image" />
            <p>Задач пока нет</p>
            <span>Добавьте свою первую задачу!</span>
          </div>
        ) : (
          filteredTasks.map(task => (
            <div key={task.id} className={`task-item priority-${task.priority}`}>
              {editingId === task.id ? (
                <div className="task-edit">
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="edit-input"
                    autoFocus
                  />
                  <button onClick={() => saveEdit(task.id)} className="save-btn">
                    💾
                  </button>
                </div>
              ) : (
                <>
                  <div className="task-content">
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                      className="task-checkbox"
                    />
                    <span 
                      className={`task-text ${task.completed ? 'completed' : ''}`}
                      onDoubleClick={() => startEdit(task)}
                    >
                      {task.text}
                    </span>
                  </div>
                  
                  <div className="task-actions">
                    <select 
                      value={task.priority}
                      onChange={(e) => setPriority(task.id, e.target.value)}
                      className="priority-select"
                      style={{ backgroundColor: getPriorityColor(task.priority) }}
                    >
                      <option value="high">Высокий</option>
                      <option value="medium">Средний</option>
                      <option value="low">Низкий</option>
                    </select>
                    
                    <button onClick={() => startEdit(task)} className="edit-btn" title="Редактировать">
                       <img src={buildIcon} alt="Редактировать" className="action-icon" />
                    </button>
                    
                    <button onClick={() => deleteTask(task.id)} className="delete-btn" title="Удалить">
                      <img src={deleteIcon} alt="Удалить" className="action-icon" />
                    </button>
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {tasks.length > 0 && (
        <div className="clear-completed">
          <button 
            onClick={() => setTasks(tasks.filter(task => !task.completed))}
            className="clear-btn"
          >
            Очистить выполненные
          </button>
        </div>
      )}
    </div>
  );
}

export default App;