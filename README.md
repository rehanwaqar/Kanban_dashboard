# Taskboard — Interactive Kanban Board

A responsive three-column Kanban board built with semantic HTML, CSS Grid, CSS custom properties, and JavaScript.

## Features

- **Single Source of Truth (`tasks` array)**: All cards and column counts render dynamically from a single `tasks` state array using `['todo', 'doing', 'done']` status ordering.
- **Add Task Form**: Submit tasks with a title, due date, and priority (`Low`, `Medium`, `High`) into **To Do** without page reloads, with inline validation rejecting empty titles.
- **Move & Delete Tasks (Event Delegation)**: Move cards left or right across columns, drag and drop between columns, or delete tasks with an inline confirmation step handled via board-level `data-id` and `data-action` event delegation.
- **Inline Title Editing**: Double-click any task title to edit it inline (`Enter` or blur to save, `Escape` to cancel).
- **Priority Filtering & Light/Dark Mode**: Filter cards by priority from the top bar and toggle between Light and Dark themes with `localStorage` persistence.
- **Responsive Layout**: Displays **To Do**, **In Progress**, and **Done** side by side with CSS Grid (`repeat(3, 1fr)`) and stacks vertically below `700px`.

## Project Structure

```text
├── index.html          # HTML entry point, fonts, and theme pre-paint script
├── metadata.json       # App metadata
├── package.json        # Project scripts and dependencies
├── README.md           # Project documentation
└── src/
    ├── App.jsx         # Kanban board state, event delegation, and rendering
    ├── index.css       # Light/dark CSS variables, Grid layout, and responsive styles
    └── main.jsx        # React root mount
```

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```
