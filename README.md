# Taskboard — Kanban Board Layout

A responsive three-column Kanban board built with semantic HTML, CSS Grid, CSS custom properties, and React + JavaScript.

## Features

- **Header & Add Task Form**: App header with a form containing a task title input, priority selector (`Low`, `Medium`, `High`), and submit button that adds tasks to the **To Do** column.
- **Three-Column Grid Layout**: Uses CSS Grid (`grid-template-columns: repeat(3, 1fr)`) to render **To Do**, **In Progress**, and **Done** columns side by side on desktop screens.
- **Live Column Counts & Drop Zones**: Displays live task counts next to each column heading and enforces a column `min-height` so empty columns remain visible drop targets.
- **Consistent Task Cards**: Reusable `.task-card` styling with semantic `.task-title`, priority labels (`.priority-high`, `.priority-medium`, `.priority-low`) driven by CSS variables, and due dates.
- **Drag & Drop**: Drag task cards between columns to update their status.
- **Responsive Design**: Columns stack vertically (`grid-template-columns: 1fr`) on screens narrower than `700px`.

## Project Structure

```text
├── index.html          # HTML entry point and font imports
├── metadata.json       # App metadata
├── package.json        # Project scripts and dependencies
├── README.md           # Project documentation
└── src/
    ├── App.jsx         # Kanban board layout and state
    ├── index.css       # CSS custom properties, Grid layout, and responsive styles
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
