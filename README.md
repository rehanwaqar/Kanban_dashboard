# Taskboard — Kanban Board Capstone

A responsive, accessible three-column Kanban board built with semantic HTML, CSS Grid, CSS custom properties, and JavaScript.

## Live Demo

- **GitHub Pages**: [https://rehanwaqar.github.io/Kanban_dashboard/](https://rehanwaqar.github.io/Kanban_dashboard/)

> **Screenshots / Demo**: Add 2–3 screenshots or a short screen recording GIF here before submitting to GitHub.

## Features

- **HTML Drag & Drop**: Drag task cards between **To Do**, **In Progress**, and **Done** using the native Drag and Drop API (`draggable`, `dragstart`, `dataTransfer`, `dragover`, `dragleave`, `drop`) with clear target-column highlighting and instant `localStorage` persistence.
- **Keyboard & Screen Reader Accessibility**: Every task keeps keyboard-reachable move-left, move-right, and delete buttons with high-contrast `:focus-visible` outlines, clear ARIA labels, and `aria-live` status announcements.
- **Overdue Warning & Progress Bar**: Cards past their due date (and not yet in **Done**) display a warning surface tint and `Overdue` label, while a semantic `<progress>` bar tracks the percentage of tasks completed.
- **`localStorage` Persistence**: Saves every change with `saveTasks()` (`JSON.stringify`) and restores safely on reload with `loadTasks()` (`JSON.parse`, defaulting to an empty board when nothing is saved).
- **Import Sample Tasks (Public API)**: Fetches 5 todos from `https://jsonplaceholder.typicode.com/todos?_limit=5` using `async/await` and `try/catch`, placing completed items in **Done** and pending items in **To Do** with loading and error states.
- **Live Search & Priority Filtering**: Filter cards case-insensitively as you type (`.toLowerCase().includes()`) and filter by priority level without modifying saved data.
- **Inline Editing & Safe Delete**: Double-click any task title to edit inline; delete individual cards or clear the board with inline confirmation.
- **Light & Dark Mode**: Persistent theme toggle using CSS custom properties tuned for readable contrast in both themes.
- **Responsive Design**: Side-by-side 3-column CSS Grid (`repeat(3, 1fr)`) that stacks cleanly on phones down to `375px`.

## Project Structure

```text
├── .github/workflows/deploy.yml  # GitHub Pages build & deploy workflow
├── index.html                    # HTML entry point, fonts, and theme pre-paint script
├── metadata.json                 # App metadata
├── package.json                  # Project scripts and dependencies
├── README.md                     # Project documentation and deployment guide
├── vite.config.ts                # Vite configuration (base: '/Kanban_dashboard/' for builds)
└── src/
    ├── App.jsx                   # Kanban state, Drag & Drop, accessibility, API import, and persistence
    ├── index.css                 # Light/dark CSS variables, Grid layout, and responsive styles
    └── main.jsx                  # React root mount
```

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production (outputs static files to `dist/`):
   ```bash
   npm run build
   ```

## Deploying as a Static Site

- **GitHub Pages (included workflow)**: Push to `main`, then open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**. Every push builds `dist/` with `base: '/Kanban_dashboard/'` and publishes it automatically.
- **Netlify**: Connect your GitHub repo, set the build command to `npm run build`, and set the publish directory to `dist`.
