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
import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY_TASKS = 'taskboard-tasks-v2';
const LEGACY_STORAGE_KEY_TASKS = 'taskboard-tasks-v1';
const STORAGE_KEY_THEME = 'taskboard-theme';

const STATUS_ORDER = ['todo', 'doing', 'done'];

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const INITIAL_TASKS = [
  {
    id: 1,
    title: 'Structure single tasks data array',
    priority: 'high',
    status: 'todo',
    dueDate: 'Dec 19',
    dueDateIso: '2026-12-19',
  },
  {
    id: 2,
    title: 'Validate add-task form input',
    priority: 'medium',
    status: 'todo',
    dueDate: 'Dec 20',
    dueDateIso: '2026-12-20',
  },
  {
    id: 3,
    title: 'Persist task list in localStorage',
    priority: 'low',
    status: 'todo',
    dueDate: 'Dec 22',
    dueDateIso: '2026-12-22',
  },
  {
    id: 4,
    title: 'Wire click delegation on board',
    priority: 'high',
    status: 'doing',
    dueDate: 'Dec 18',
    dueDateIso: '2026-12-18',
  },
  {
    id: 5,
    title: 'Support double-click title editing',
    priority: 'medium',
    status: 'doing',
    dueDate: 'Dec 21',
    dueDateIso: '2026-12-21',
  },
  {
    id: 6,
    title: 'Build responsive 3-column CSS Grid',
    priority: 'low',
    status: 'done',
    dueDate: 'Dec 17',
    dueDateIso: '2026-12-17',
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

function normalizeTask(task) {
  const rawStatus = task.status ?? task.column ?? 'todo';
  const normalizedStatus =
    rawStatus === 'in-progress'
      ? 'doing'
      : STATUS_ORDER.includes(rawStatus)
        ? rawStatus
        : 'todo';

  return {
    id: task.id,
    title: String(task.title ?? ''),
    priority: task.priority ?? 'medium',
    status: normalizedStatus,
    dueDate: task.dueDate ?? formatDueDate(getDefaultDueDateIso()),
    dueDateIso: task.dueDateIso ?? getDefaultDueDateIso(),
  };
}

function loadInitialTasks() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY_TASKS) ??
      localStorage.getItem(LEGACY_STORAGE_KEY_TASKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map(normalizeTask);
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
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [dragOverColumn, setDragOverColumn] = useState(null);

  const titleInputRef = useRef(null);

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
      setFormError('Please enter a task title.');
      titleInputRef.current?.focus();
      return;
    }

    const iso = newDueDate || getDefaultDueDateIso();
    const created = {
      id: Date.now(),
      title: trimmed,
      priority: newPriority,
      status: 'todo',
      dueDate: formatDueDate(iso),
      dueDateIso: iso,
    };

    setTasks((prev) => [created, ...prev]);
    setNewTitle('');
    setFormError('');
  }

  function moveTask(taskId, direction) {
    setTasks((prev) =>
      prev.map((task) => {
        if (String(task.id) !== String(taskId)) {
          return task;
        }
        const currentIndex = STATUS_ORDER.indexOf(task.status);
        const nextIndex = currentIndex + direction;
        if (nextIndex < 0 || nextIndex >= STATUS_ORDER.length) {
          return task;
        }
        return { ...task, status: STATUS_ORDER[nextIndex] };
      }),
    );
    setConfirmDeleteId(null);
  }

  function deleteTask(taskId) {
    setTasks((prev) =>
      prev.filter((task) => String(task.id) !== String(taskId)),
    );
    setConfirmDeleteId(null);
  }

  function handleBoardClick(event) {
    const actionBtn = event.target.closest('[data-action]');
    if (!actionBtn) {
      return;
    }

    const card = actionBtn.closest('[data-id]');
    if (!card) {
      return;
    }

    const taskId = card.dataset.id;
    const action = actionBtn.dataset.action;

    if (action === 'move-left') {
      moveTask(taskId, -1);
    } else if (action === 'move-right') {
      moveTask(taskId, 1);
    } else if (action === 'request-delete') {
      setConfirmDeleteId(taskId);
    } else if (action === 'confirm-delete') {
      deleteTask(taskId);
    } else if (action === 'cancel-delete') {
      setConfirmDeleteId(null);
    }
  }

  function startEditing(task) {
    setEditingTaskId(String(task.id));
    setEditingTitle(task.title);
    setConfirmDeleteId(null);
  }

  function commitEdit(taskId) {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      setTasks((prev) =>
        prev.map((task) =>
          String(task.id) === String(taskId)
            ? { ...task, title: trimmed }
            : task,
        ),
      );
    }
    setEditingTaskId(null);
    setEditingTitle('');
  }

  function cancelEdit() {
    setEditingTaskId(null);
    setEditingTitle('');
  }

  function handleDrop(targetStatus) {
    if (draggedTaskId === null) {
      return;
    }
    setTasks((prev) =>
      prev.map((task) =>
        String(task.id) === String(draggedTaskId)
          ? { ...task, status: targetStatus }
          : task,
      ),
    );
    setDraggedTaskId(null);
    setDragOverColumn(null);
  }

  function handleClearDone() {
    setTasks((prev) => prev.filter((task) => task.status !== 'done'));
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
        <div className="composer-wrapper">
          <form className="add-task-form" onSubmit={handleAddTask} noValidate>
            <label htmlFor="task-title-input" className="sr-only">
              Task title
            </label>
            <input
              ref={titleInputRef}
              id="task-title-input"
              type="text"
              className={`task-input${formError ? ' task-input--error' : ''}`}
              placeholder="Add a task to To Do..."
              aria-invalid={Boolean(formError)}
              aria-describedby={formError ? 'task-form-error' : undefined}
              value={newTitle}
              onChange={(e) => {
                setNewTitle(e.target.value);
                if (formError && e.target.value.trim()) {
                  setFormError('');
                }
              }}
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

          {formError && (
            <p id="task-form-error" className="form-error" role="alert">
              {formError}
            </p>
          )}
        </div>

        <div
          className="board"
          aria-label="Kanban board"
          onClick={handleBoardClick}
        >
          {COLUMNS.map((col) => {
            const allColumnTasks = tasks.filter(
              (task) => task.status === col.id,
            );
            const columnTasks =
              priorityFilter === 'all'
                ? allColumnTasks
                : allColumnTasks.filter(
                    (task) => task.priority === priorityFilter,
                  );
            const isDragTarget = dragOverColumn === col.id;
            const colIndex = STATUS_ORDER.indexOf(col.id);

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
                    columnTasks.map((task) => {
                      const taskIdStr = String(task.id);
                      const isEditing = editingTaskId === taskIdStr;
                      const isConfirmingDelete = confirmDeleteId === taskIdStr;

                      return (
                        <article
                          key={task.id}
                          data-id={task.id}
                          className={`task-card${
                            String(draggedTaskId) === taskIdStr
                              ? ' task-card--dragging'
                              : ''
                          }`}
                          draggable={!isEditing && !isConfirmingDelete}
                          onDragStart={() => setDraggedTaskId(task.id)}
                          onDragEnd={() => {
                            setDraggedTaskId(null);
                            setDragOverColumn(null);
                          }}
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              className="task-edit-input"
                              aria-label="Edit task title"
                              value={editingTitle}
                              autoFocus
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onBlur={() => commitEdit(task.id)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  commitEdit(task.id);
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  cancelEdit();
                                }
                              }}
                            />
                          ) : (
                            <h3
                              className="task-title"
                              title="Double-click to edit title"
                              onDoubleClick={() => startEditing(task)}
                            >
                              {task.title}
                            </h3>
                          )}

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

                            {!isConfirmingDelete && (
                              <div className="task-actions">
                                {colIndex > 0 && (
                                  <button
                                    type="button"
                                    className="card-action-btn"
                                    data-action="move-left"
                                    aria-label={`Move "${task.title}" left`}
                                    title="Move left"
                                  >
                                    <ChevronLeft
                                      size={14}
                                      strokeWidth={2}
                                      aria-hidden="true"
                                    />
                                  </button>
                                )}
                                {colIndex < STATUS_ORDER.length - 1 && (
                                  <button
                                    type="button"
                                    className="card-action-btn"
                                    data-action="move-right"
                                    aria-label={`Move "${task.title}" right`}
                                    title="Move right"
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
                                  data-action="request-delete"
                                  aria-label={`Delete "${task.title}"`}
                                  title="Delete task"
                                >
                                  <X
                                    size={13}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                  />
                                </button>
                              </div>
                            )}
                          </div>

                          {isConfirmingDelete && (
                            <div className="task-confirm-row">
                              <span className="task-confirm-label">
                                Delete task?
                              </span>
                              <div className="task-confirm-actions">
                                <button
                                  type="button"
                                  className="confirm-btn"
                                  data-action="cancel-delete"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  className="confirm-btn confirm-btn--danger"
                                  data-action="confirm-delete"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          )}
                        </article>
                      );
                    })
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
