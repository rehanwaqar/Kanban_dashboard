/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Minus,
  Moon,
  Sun,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';

const STORAGE_KEY_TASKS = 'taskboard-tasks-v1';
const STORAGE_KEY_THEME = 'taskboard-theme';

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const COLUMN_ORDER = ['todo', 'in-progress', 'done'];

const INITIAL_TASKS = [
  {
    id: 'task-1',
    title: 'Draft semantic HTML structure',
    priority: 'high',
    dueDate: 'Dec 9',
    dueDateIso: '2026-12-09',
    column: 'todo',
  },
  {
    id: 'task-2',
    title: 'Set up CSS Grid column layout',
    priority: 'medium',
    dueDate: 'Dec 11',
    dueDateIso: '2026-12-11',
    column: 'todo',
  },
  {
    id: 'task-3',
    title: 'Define color tokens for priorities',
    priority: 'low',
    dueDate: 'Dec 14',
    dueDateIso: '2026-12-14',
    column: 'todo',
  },
  {
    id: 'task-4',
    title: 'Build Add Task header form',
    priority: 'high',
    dueDate: 'Dec 8',
    dueDateIso: '2026-12-08',
    column: 'in-progress',
  },
  {
    id: 'task-5',
    title: 'Test responsive stacking under 700px',
    priority: 'medium',
    dueDate: 'Dec 12',
    dueDateIso: '2026-12-12',
    column: 'in-progress',
  },
  {
    id: 'task-6',
    title: 'Initialize repository and starter files',
    priority: 'low',
    dueDate: 'Dec 6',
    dueDateIso: '2026-12-06',
    column: 'done',
  },
];

const PRIORITY_LABEL = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

const FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'high', label: 'High' },
  { id: 'medium', label: 'Medium' },
  { id: 'low', label: 'Low' },
];

function getDefaultDueDateIso() {
  const due = new Date();
  due.setDate(due.getDate() + 3);
  return due.toISOString().split('T')[0];
}

function formatDueDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

function loadInitialTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_TASKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to starter tasks if storage is unavailable
  }
  return INITIAL_TASKS;
}

function getInitialTheme() {
  if (typeof document !== 'undefined') {
    return document.documentElement.classList.contains('dark')
      ? 'dark'
      : 'light';
  }
  return 'light';
}

function PriorityIcon({ priority }) {
  if (priority === 'high') {
    return <ArrowUp size={12} strokeWidth={2.4} aria-hidden="true" />;
  }
  if (priority === 'medium') {
    return <Minus size={12} strokeWidth={2.4} aria-hidden="true" />;
  }
  return <ArrowDown size={12} strokeWidth={2.4} aria-hidden="true" />;
}

function BrandMark() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="2"
        width="3.75"
        height="14"
        rx="1.1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="7.125"
        y="2"
        width="3.75"
        height="10"
        rx="1.1"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="12.75"
        y="2"
        width="3.75"
        height="6.5"
        rx="1.1"
        fill="currentColor"
      />
    </svg>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(loadInitialTasks);
  const [theme, setTheme] = useState(getInitialTheme);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDueDate, setNewDueDate] = useState(getDefaultDueDateIso);
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(STORAGE_KEY_THEME, theme);
    } catch {
      // Ignore storage write errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
    } catch {
      // Ignore storage write errors
    }
  }, [tasks]);

  function handleToggleTheme() {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }

  function handleAddTask(event) {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      return;
    }

    const iso = newDueDate || getDefaultDueDateIso();
    const created = {
      id: `task-${Date.now()}`,
      title: trimmed,
      priority: newPriority,
      dueDate: formatDueDate(iso),
      dueDateIso: iso,
      column: 'todo',
    };

    setTasks((prev) => [created, ...prev]);
    setNewTitle('');
  }

  function handleDrop(targetColumn) {
    if (!draggedTaskId) {
      return;
    }
    setTasks((prev) =>
      prev.map((task) =>
        task.id === draggedTaskId ? { ...task, column: targetColumn } : task,
      ),
    );
    setDraggedTaskId(null);
    setDragOverColumn(null);
  }

  function handleMoveTask(taskId, direction) {
    setTasks((prev) =>
      prev.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        const currentIndex = COLUMN_ORDER.indexOf(task.column);
        const nextIndex = currentIndex + direction;
        if (nextIndex < 0 || nextIndex >= COLUMN_ORDER.length) {
          return task;
        }
        return { ...task, column: COLUMN_ORDER[nextIndex] };
      }),
    );
  }

  function handleDeleteTask(taskId) {
    setTasks((prev) => prev.filter((task) => task.id !== taskId));
  }

  function handleClearDone() {
    setTasks((prev) => prev.filter((task) => task.column !== 'done'));
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <a href="#top" className="brand-mark">
            <BrandMark />
            <h1 className="app-title">Taskboard</h1>
          </a>

          <div
            className="filter-group"
            role="group"
            aria-label="Filter tasks by priority"
          >
            {FILTER_OPTIONS.map((option) => {
              const isActive = priorityFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={`filter-tab${isActive ? ' filter-tab--active' : ''}`}
                  aria-pressed={isActive}
                  onClick={() => setPriorityFilter(option.id)}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="theme-toggle"
            onClick={handleToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
          >
            {theme === 'dark' ? (
              <Sun size={15} strokeWidth={2} aria-hidden="true" />
            ) : (
              <Moon size={15} strokeWidth={2} aria-hidden="true" />
            )}
            <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
          </button>
        </div>
      </header>

      <main id="top" className="board-workspace">
        <form className="add-task-form" onSubmit={handleAddTask}>
          <label htmlFor="task-title-input" className="sr-only">
            Task title
          </label>
          <input
            id="task-title-input"
            type="text"
            className="task-input"
            placeholder="Add a task to To Do..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
          />

          <label htmlFor="task-due-input" className="sr-only">
            Due date
          </label>
          <input
            id="task-due-input"
            type="date"
            className="date-input"
            value={newDueDate}
            onChange={(e) => setNewDueDate(e.target.value)}
          />

          <label htmlFor="task-priority-select" className="sr-only">
            Priority
          </label>
          <select
            id="task-priority-select"
            className="priority-select"
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button type="submit" className="add-task-btn">
            Add task
          </button>
        </form>

        <div className="board" aria-label="Kanban board">
          {COLUMNS.map((col) => {
            const allColumnTasks = tasks.filter(
              (task) => task.column === col.id,
            );
            const columnTasks =
              priorityFilter === 'all'
                ? allColumnTasks
                : allColumnTasks.filter(
                    (task) => task.priority === priorityFilter,
                  );
            const isDragTarget = dragOverColumn === col.id;
            const colIndex = COLUMN_ORDER.indexOf(col.id);

            return (
              <section
                key={col.id}
                className={`column${isDragTarget ? ' column--drag-over' : ''}`}
                aria-labelledby={`heading-${col.id}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverColumn !== col.id) {
                    setDragOverColumn(col.id);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverColumn === col.id) {
                    setDragOverColumn(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  handleDrop(col.id);
                }}
              >
                <header className="column-header">
                  <div className="column-heading-group">
                    <h2 id={`heading-${col.id}`} className="column-title">
                      {col.title}
                    </h2>
                    <span className="column-count">({columnTasks.length})</span>
                  </div>
                  {col.id === 'done' && allColumnTasks.length > 0 && (
                    <button
                      type="button"
                      className="clear-column-btn"
                      onClick={handleClearDone}
                    >
                      Clear
                    </button>
                  )}
                </header>

                <div className="task-list">
                  {columnTasks.length === 0 ? (
                    <div className="column-empty">
                      {priorityFilter !== 'all' && allColumnTasks.length > 0
                        ? `No ${priorityFilter} priority tasks`
                        : 'Drop tasks here'}
                    </div>
                  ) : (
                    columnTasks.map((task) => (
                      <article
                        key={task.id}
                        className={`task-card${
                          draggedTaskId === task.id
                            ? ' task-card--dragging'
                            : ''
                        }`}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverColumn(null);
                        }}
                      >
                        <h3 className="task-title">{task.title}</h3>
                        <div className="task-footer">
                          <div className="task-meta">
                            <span
                              className={`priority-label priority-${task.priority}`}
                            >
                              <PriorityIcon priority={task.priority} />
                              {PRIORITY_LABEL[task.priority]}
                            </span>
                            <span className="meta-separator" aria-hidden="true">
                              ·
                            </span>
                            <time
                              className="task-due"
                              dateTime={task.dueDateIso}
                            >
                              Due {task.dueDate}
                            </time>
                          </div>

                          <div className="task-actions">
                            {colIndex > 0 && (
                              <button
                                type="button"
                                className="card-action-btn"
                                onClick={() => handleMoveTask(task.id, -1)}
                                aria-label={`Move "${task.title}" left`}
                                title="Move back"
                              >
                                <ChevronLeft
                                  size={14}
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                            {colIndex < COLUMN_ORDER.length - 1 && (
                              <button
                                type="button"
                                className="card-action-btn"
                                onClick={() => handleMoveTask(task.id, 1)}
                                aria-label={`Move "${task.title}" right`}
                                title="Move forward"
                              >
                                <ChevronRight
                                  size={14}
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                            <button
                              type="button"
                              className="card-action-btn card-action-btn--delete"
                              onClick={() => handleDeleteTask(task.id)}
                              aria-label={`Delete "${task.title}"`}
                              title="Delete task"
                            >
                              <X size={13} strokeWidth={2} aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
