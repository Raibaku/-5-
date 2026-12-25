import React, { useEffect, useState } from 'react';
import './App.css';

function Task({ task, onDelete, onToggle, onEdit }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(task.name);

  function save() {
    if (name.trim() !== '') {
      onEdit(task.id, name.trim());
      setIsEditing(false);
    }
  }

  return (
    <div className={`task ${task.completed ? 'done' : ''}`}>
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        aria-label="Отметить выполнение"
      />

      {isEditing ? (
        <>
          <input
            className="edit-input"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') save();
            }}
            aria-label="Новое название задачи"
          />
          <button onClick={save}>Сохранить</button>
          <button className="secondary" onClick={() => {
            setName(task.name);
            setIsEditing(false);
          }}>Отмена</button>
        </>
      ) : (
        <>
          <span className="task-name">{task.name}</span>
          <button className="secondary" onClick={() => setIsEditing(true)}>
            Изменить
          </button>
        </>
      )}

      <button className="delete-button" onClick={() => onDelete(task.id)}>
        Удалить
      </button>
    </div>
  );
}

function AddTaskForm({ onAdd }) {
  const [name, setName] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (name.trim() !== '') {
      onAdd(name.trim());
      setName('');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="add-form">
      <input
        type="text"
        placeholder="Введите название задачи"
        value={name}
        onChange={(event) => setName(event.target.value)}
        aria-label="Название новой задачи"
      />
      <button type="submit">Добавить</button>
    </form>
  );
}

function Filter({
  showDone,
  setShowDone,
  showNotDone,
  setShowNotDone
}) {
  return (
    <div className="filter">
      <label>
        <input
          type="checkbox"
          checked={showDone}
          onChange={(event) => setShowDone(event.target.checked)}
        />
        Показывать выполненные
      </label>

      <label>
        <input
          type="checkbox"
          checked={showNotDone}
          onChange={(event) => setShowNotDone(event.target.checked)}
        />
        Показывать невыполненные
      </label>
    </div>
  );
}

function TaskList({ tasks, onDelete, onToggle, onEdit }) {
  if (tasks.length === 0) {
    return <p className="empty-message">Нет задач для отображения.</p>;
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <Task
          key={task.id}
          task={task}
          onDelete={onDelete}
          onToggle={onToggle}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const savedTasks = localStorage.getItem('react-lab5-tasks');
      return savedTasks ? JSON.parse(savedTasks) : [];
    } catch {
      return [];
    }
  });

  const [showDone, setShowDone] = useState(true);
  const [showNotDone, setShowNotDone] = useState(true);

  useEffect(() => {
    localStorage.setItem('react-lab5-tasks', JSON.stringify(tasks));
  }, [tasks]);

  function addTask(name) {
    const newTask = {
      id: Date.now(),
      name,
      completed: false
    };
    setTasks([...tasks, newTask]);
  }

  function deleteTask(id) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  function toggleTask(id) {
    setTasks(tasks.map((task) =>
      task.id === id
        ? { ...task, completed: !task.completed }
        : task
    ));
  }

  function editTask(id, name) {
    setTasks(tasks.map((task) =>
      task.id === id ? { ...task, name } : task
    ));
  }

  const filteredTasks = tasks.filter((task) => {
    if (task.completed && showDone) return true;
    if (!task.completed && showNotDone) return true;
    return false;
  });

  const completedCount = tasks.filter((task) => task.completed).length;

  return (
    <main className="app">
      <header className="app-header">
        <p className="eyebrow">React · Лабораторная работа № 5</p>
        <h1>Мой список задач</h1>
        <p className="subtitle">Планируйте дела и отмечайте выполненное.</p>
      </header>

      <AddTaskForm onAdd={addTask} />

      <Filter
        showDone={showDone}
        setShowDone={setShowDone}
        showNotDone={showNotDone}
        setShowNotDone={setShowNotDone}
      />

      <TaskList
        tasks={filteredTasks}
        onDelete={deleteTask}
        onToggle={toggleTask}
        onEdit={editTask}
      />

      <footer className="statistics">
        <span>Всего задач: <strong>{tasks.length}</strong></span>
        <span>Выполнено: <strong>{completedCount}</strong></span>
        <span>Осталось: <strong>{tasks.length - completedCount}</strong></span>
      </footer>
    </main>
  );
}
