/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Download,
  Loader2,
  Minus,
  Moon,
  Search,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

const STORAGE_KEY_TASKS = 'taskboard-tasks-v2';
const LEGACY_STORAGE_KEY_TASKS = 'taskboard-tasks-v1';
const STORAGE_KEY_THEME = 'taskboard-theme';
const SAMPLE_TASKS_URL = 'https://jsonplaceholder.typicode.com/todos?_limit=5';

const STATUS_ORDER = ['todo', 'doing', 'done'];

const COLUMNS = [
  { id: 'todo', title: 'To Do' },
  { id: 'doing', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const COLUMN_TITLE = {
  todo: 'To Do',
  doing: 'In Progress',
  done: 'Done',
};

const PRIORITY_CYCLE = ['high', 'medium', 'low'];

const PRIORITY_LABEL = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

function toLocalDateIso(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayIso() {
  return toLocalDateIso(new Date());
}

function getDefaultDueDateIso() {
  const due = new Date();
  due.setDate(due.getDate() + 3);
  return toLocalDateIso(due);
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

function isTaskOverdue(task, todayIso) {
  if (!task.dueDateIso || task.status === 'done') {
    return false;
  }
  return task.dueDateIso < todayIso;
}

function normalizeTask(task) {
  const rawStatus = task.status ?? task.column ?? 'todo';
  const normalizedStatus =
    rawStatus === 'in-progress'
      ? 'doing'
      : STATUS_ORDER.includes(rawStatus)
        ? rawStatus
        : 'todo';

  const fallbackIso = getDefaultDueDateIso();
  const priority = PRIORITY_CYCLE.includes(task.priority)
    ? task.priority
    : 'medium';

  return {
    id: task.id,
    title: String(task.title ?? ''),
    priority,
    status: normalizedStatus,
    dueDate: task.dueDate ?? formatDueDate(fallbackIso),
    dueDateIso: task.dueDateIso ?? fallbackIso,
  };
}

function saveTasks(nextTasks) {
  try {
    localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(nextTasks));
  } catch {
    // Ignore storage quota or private-mode write errors
  }
}

function loadTasks() {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY_TASKS) ??
      localStorage.getItem(LEGACY_STORAGE_KEY_TASKS);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.map(normalizeTask);
  } catch {
    return [];
  }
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
  const [tasks, setTasks] = useState(loadTasks);
  const [theme, setTheme] = useState(getInitialTheme);
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDueDate, setNewDueDate] = useState(getDefaultDueDateIso);
  const [formError, setFormError] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const [importNotice, setImportNotice] = useState('');
  const [announcement, setAnnouncement] = useState('');
  const [confirmClearBoard, setConfirmClearBoard] = useState(false);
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
    if (!importNotice) {
      return undefined;
    }
    const timer = window.setTimeout(() => setImportNotice(''), 3500);
    return () => window.clearTimeout(timer);
  }, [importNotice]);

  function updateTasks(updater) {
    setTasks((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveTasks(next);
      return next;
    });
  }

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

    updateTasks((prev) => [created, ...prev]);
    setNewTitle('');
    setFormError('');
    setAnnouncement(`Added "${trimmed}" to To Do.`);
  }

  async function handleImportSampleTasks() {
    if (isImporting) {
      return;
    }
    setIsImporting(true);
    setImportError('');
    setImportNotice('');

    try {
      const response = await fetch(SAMPLE_TASKS_URL);
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const items = await response.json();
      if (!Array.isArray(items)) {
        throw new Error('Unexpected response format.');
      }

      const baseId = Date.now();
      const dueIso = getDefaultDueDateIso();
      const dueFormatted = formatDueDate(dueIso);

      const imported = items.map((item, index) => ({
        id: baseId + index,
        title: String(item.title ?? '').trim() || `Sample task ${index + 1}`,
        priority: PRIORITY_CYCLE[index % PRIORITY_CYCLE.length],
        status: item.completed ? 'done' : 'todo',
        dueDate: dueFormatted,
        dueDateIso: dueIso,
      }));

      updateTasks((prev) => [...imported, ...prev]);
      const msg = `Imported ${imported.length} sample tasks.`;
      setImportNotice(msg);
      setAnnouncement(msg);
    } catch {
      setImportError(
        'Could not import sample tasks. Check your connection and try again.',
      );
    } finally {
      setIsImporting(false);
    }
  }

  function moveTaskToStatus(taskId, targetStatus) {
    if (!STATUS_ORDER.includes(targetStatus)) {
      return;
    }
    let movedTitle = '';
    updateTasks((prev) =>
      prev.map((task) => {
        if (String(task.id) !== String(taskId) || task.status === targetStatus) {
          return task;
        }
        movedTitle = task.title;
        return { ...task, status: targetStatus };
      }),
    );
    if (movedTitle) {
      setAnnouncement(`Moved "${movedTitle}" to ${COLUMN_TITLE[targetStatus]}.`);
    }
    setConfirmDeleteId(null);
  }

  function moveTask(taskId, direction) {
    let targetStatus = null;
    let movedTitle = '';
    updateTasks((prev) =>
      prev.map((task) => {
        if (String(task.id) !== String(taskId)) {
          return task;
        }
        const currentIndex = STATUS_ORDER.indexOf(task.status);
        const nextIndex = currentIndex + direction;
        if (nextIndex < 0 || nextIndex >= STATUS_ORDER.length) {
          return task;
        }
        targetStatus = STATUS_ORDER[nextIndex];
        movedTitle = task.title;
        return { ...task, status: targetStatus };
      }),
    );
    if (movedTitle && targetStatus) {
      setAnnouncement(`Moved "${movedTitle}" to ${COLUMN_TITLE[targetStatus]}.`);
    }
    setConfirmDeleteId(null);
  }

  function deleteTask(taskId) {
    const existing = tasks.find((task) => String(task.id) === String(taskId));
    updateTasks((prev) =>
      prev.filter((task) => String(task.id) !== String(taskId)),
    );
    if (existing) {
      setAnnouncement(`Deleted "${existing.title}".`);
    }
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
      updateTasks((prev) =>
        prev.map((task) =>
          String(task.id) === String(taskId)
            ? { ...task, title: trimmed }
            : task,
        ),
      );
      setAnnouncement(`Updated task title to "${trimmed}".`);
    }
    setEditingTaskId(null);
    setEditingTitle('');
  }

  function cancelEdit() {
    setEditingTaskId(null);
    setEditingTitle('');
  }

  function handleDragStart(event, taskId) {
    const idStr = String(taskId);
    event.dataTransfer.setData('text/plain', idStr);
    event.dataTransfer.effectAllowed = 'move';
    setDraggedTaskId(idStr);
  }

  function handleDragEnd() {
    setDraggedTaskId(null);
    setDragOverColumn(null);
  }

  function handleColumnDragOver(event, columnId) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverColumn !== columnId) {
      setDragOverColumn(columnId);
    }
  }

  function handleColumnDragLeave(event, columnId) {
    if (
      event.currentTarget.contains(event.relatedTarget) ||
      dragOverColumn !== columnId
    ) {
      return;
    }
    setDragOverColumn(null);
  }

  function handleDrop(event, targetStatus) {
    event.preventDefault();
    const droppedId = event.dataTransfer.getData('text/plain') || draggedTaskId;
    setDraggedTaskId(null);
    setDragOverColumn(null);

    if (!droppedId) {
      return;
    }
    moveTaskToStatus(droppedId, targetStatus);
  }

  function handleClearDone() {
    updateTasks((prev) => prev.filter((task) => task.status !== 'done'));
    setAnnouncement('Cleared completed tasks from Done.');
  }

  function handleClearBoard() {
    updateTasks([]);
    setConfirmClearBoard(false);
    setConfirmDeleteId(null);
    setEditingTaskId(null);
    setAnnouncement('Cleared all tasks from the board.');
  }

  const todayIso = getTodayIso();
  const totalCount = tasks.length;
  const doneCount = tasks.filter((task) => task.status === 'done').length;
  const donePercent =
    totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const hasActiveFilter = normalizedQuery !== '' || priorityFilter !== 'all';

  return (
    <div className="app-shell">
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <header className="app-header">
        <div className="app-header-inner">
          <a href="#top" className="brand-mark">
            <BrandMark />
            <h1 className="app-title">Taskboard</h1>
          </a>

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

        <div className="board-toolbar">
          <div className="toolbar-filters">
            <div className="search-field">
              <Search
                size={15}
                strokeWidth={2}
                className="search-icon"
                aria-hidden="true"
              />
              <label htmlFor="task-search-input" className="sr-only">
                Search tasks
              </label>
              <input
                id="task-search-input"
                type="search"
                className="search-input"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={13} strokeWidth={2} aria-hidden="true" />
                </button>
              )}
            </div>

            <label htmlFor="priority-filter-select" className="sr-only">
              Filter by priority
            </label>
            <select
              id="priority-filter-select"
              className="filter-select"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
            >
              <option value="all">All priorities</option>
              <option value="high">High priority</option>
              <option value="medium">Medium priority</option>
              <option value="low">Low priority</option>
            </select>
          </div>

          <div className="toolbar-actions">
            <button
              type="button"
              className="toolbar-btn"
              onClick={handleImportSampleTasks}
              disabled={isImporting}
            >
              {isImporting ? (
                <Loader2
                  size={14}
                  strokeWidth={2}
                  className="spin-icon"
                  aria-hidden="true"
                />
              ) : (
                <Download size={14} strokeWidth={2} aria-hidden="true" />
              )}
              <span>
                {isImporting ? 'Importing...' : 'Import sample tasks'}
              </span>
            </button>

            {totalCount > 0 &&
              (confirmClearBoard ? (
                <div
                  className="confirm-bar"
                  role="group"
                  aria-label="Confirm clear board"
                >
                  <span className="confirm-bar-label">Clear all tasks?</span>
                  <button
                    type="button"
                    className="confirm-btn"
                    onClick={() => setConfirmClearBoard(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="confirm-btn confirm-btn--danger"
                    onClick={handleClearBoard}
                  >
                    Clear board
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="toolbar-btn toolbar-btn--danger"
                  onClick={() => setConfirmClearBoard(true)}
                >
                  <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                  <span>Clear board</span>
                </button>
              ))}
          </div>
        </div>

        {totalCount > 0 && (
          <div className="board-progress" aria-label="Completion progress">
            <progress
              className="progress-bar"
              value={doneCount}
              max={totalCount}
              aria-label={`${donePercent}% of tasks completed`}
            />
            <span className="progress-label">
              {doneCount} of {totalCount} done ({donePercent}%)
            </span>
          </div>
        )}

        {importError && (
          <div className="import-alert" role="alert">
            <span className="import-alert-text">
              <AlertCircle size={15} strokeWidth={2} aria-hidden="true" />
              {importError}
            </span>
            <button
              type="button"
              className="alert-dismiss-btn"
              aria-label="Dismiss error"
              onClick={() => setImportError('')}
            >
              <X size={14} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        )}

        {importNotice && !importError && (
          <p className="import-notice" role="status">
            {importNotice}
          </p>
        )}

        <div
          className="board"
          aria-label="Kanban board"
          onClick={handleBoardClick}
        >
          {COLUMNS.map((col) => {
            const allColumnTasks = tasks.filter(
              (task) => task.status === col.id,
            );
            const columnTasks = allColumnTasks.filter((task) => {
              const matchesPriority =
                priorityFilter === 'all' || task.priority === priorityFilter;
              const matchesSearch =
                normalizedQuery === '' ||
                task.title.toLowerCase().includes(normalizedQuery);
              return matchesPriority && matchesSearch;
            });
            const isDragTarget = dragOverColumn === col.id;
            const colIndex = STATUS_ORDER.indexOf(col.id);

            return (
              <section
                key={col.id}
                className={`column${isDragTarget ? ' column--drag-over' : ''}`}
                aria-labelledby={`heading-${col.id}`}
                onDragOver={(e) => handleColumnDragOver(e, col.id)}
                onDragLeave={(e) => handleColumnDragLeave(e, col.id)}
                onDrop={(e) => handleDrop(e, col.id)}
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
                      {hasActiveFilter && allColumnTasks.length > 0
                        ? 'No matching tasks'
                        : totalCount === 0 && col.id === 'todo'
                          ? 'No tasks yet — add one above or import samples'
                          : 'Drop tasks here'}
                    </div>
                  ) : (
                    columnTasks.map((task) => {
                      const taskIdStr = String(task.id);
                      const isEditing = editingTaskId === taskIdStr;
                      const isConfirmingDelete = confirmDeleteId === taskIdStr;
                      const overdue = isTaskOverdue(task, todayIso);

                      return (
                        <article
                          key={task.id}
                          data-id={task.id}
                          className={`task-card${
                            overdue ? ' task-card--overdue' : ''
                          }${
                            String(draggedTaskId) === taskIdStr
                              ? ' task-card--dragging'
                              : ''
                          }`}
                          draggable={!isEditing && !isConfirmingDelete}
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onDragEnd={handleDragEnd}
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
                                className={`task-due${
                                  overdue ? ' task-due--overdue' : ''
                                }`}
                                dateTime={task.dueDateIso}
                              >
                                {overdue
                                  ? `Overdue ${task.dueDate}`
                                  : `Due ${task.dueDate}`}
                              </time>
                            </div>

                            {!isConfirmingDelete && (
                              <div className="task-actions">
                                {colIndex > 0 && (
                                  <button
                                    type="button"
                                    className="card-action-btn"
                                    data-action="move-left"
                                    aria-label={`Move "${task.title}" left to ${COLUMN_TITLE[STATUS_ORDER[colIndex - 1]]}`}
                                    title={`Move to ${COLUMN_TITLE[STATUS_ORDER[colIndex - 1]]}`}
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
                                    aria-label={`Move "${task.title}" right to ${COLUMN_TITLE[STATUS_ORDER[colIndex + 1]]}`}
                                    title={`Move to ${COLUMN_TITLE[STATUS_ORDER[colIndex + 1]]}`}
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
