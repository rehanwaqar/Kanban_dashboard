/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { FormEvent, useState } from 'react';

type Priority = 'low' | 'medium' | 'high';
type ColumnId = 'todo' | 'in-progress' | 'done';

interface Task {
  id: string;
  title: string;
  priority: Priority;
  dueDate: string;
  dueDateIso: string;
  column: ColumnId;
}

interface ColumnDef {
  id: ColumnId;
  title: string;
}

const COLUMNS: ColumnDef[] = [
  { id: 'todo', title: 'To Do' },
  { id: 'in-progress', title: 'In Progress' },
  { id: 'done', title: 'Done' },
];

const INITIAL_TASKS: Task[] = [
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

const PRIORITY_LABEL: Record<Priority, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

function PriorityIcon({ priority }: { priority: Priority }) {
  if (priority === 'high') {
    return <ArrowUp size={13} strokeWidth={2.4} aria-hidden="true" />;
  }
  if (priority === 'medium') {
    return <Minus size={13} strokeWidth={2.4} aria-hidden="true" />;
  }
  return <ArrowDown size={13} strokeWidth={2.4} aria-hidden="true" />;
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('medium');
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<ColumnId | null>(null);

  function handleAddTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      return;
    }

    const due = new Date();
    due.setDate(due.getDate() + 3);
    const formatted = due.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    const iso = due.toISOString().split('T')[0];

    const created: Task = {
      id: `task-${Date.now()}`,
      title: trimmed,
      priority: newPriority,
      dueDate: formatted,
      dueDateIso: iso,
      column: 'todo',
    };

    setTasks((prev) => [created, ...prev]);
    setNewTitle('');
  }

  function handleDrop(targetColumn: ColumnId) {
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

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-title">Taskboard</h1>

          <form className="add-task-form" onSubmit={handleAddTask}>
            <label htmlFor="task-title-input" className="sr-only">
              Task title
            </label>
            <input
              id="task-title-input"
              type="text"
              className="task-input"
              placeholder="New task title..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />

            <label htmlFor="task-priority-select" className="sr-only">
              Priority
            </label>
            <select
              id="task-priority-select"
              className="priority-select"
              value={newPriority}
              onChange={(e) => setNewPriority(e.target.value as Priority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>

            <button type="submit" className="add-task-btn">
              Add task
            </button>
          </form>
        </div>
      </header>

      <main className="board-workspace">
        <div className="board" aria-label="Kanban board">
          {COLUMNS.map((col) => {
            const columnTasks = tasks.filter((task) => task.column === col.id);
            const isDragTarget = dragOverColumn === col.id;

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
                  <h2 id={`heading-${col.id}`} className="column-title">
                    {col.title}
                  </h2>
                  <span className="column-count">({columnTasks.length})</span>
                </header>

                <div className="task-list">
                  {columnTasks.length === 0 ? (
                    <div className="column-empty">Drop tasks here</div>
                  ) : (
                    columnTasks.map((task) => (
                      <article
                        key={task.id}
                        className={`task-card${
                          draggedTaskId === task.id ? ' task-card--dragging' : ''
                        }`}
                        draggable
                        onDragStart={() => setDraggedTaskId(task.id)}
                        onDragEnd={() => {
                          setDraggedTaskId(null);
                          setDragOverColumn(null);
                        }}
                      >
                        <h3 className="task-title">{task.title}</h3>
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
                          <time className="task-due" dateTime={task.dueDateIso}>
                            Due {task.dueDate}
                          </time>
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
