# Gantt RO App — Critical Path Calculator

A web application for **project scheduling** using the **Critical Path Method (CPM)**. Built with Angular 20, it lets you define project tasks, compute earliest/latest dates, detect the critical path, and visualize results on an interactive Gantt diagram.

---

## Features

- **Task Input Table** — Enter tasks with their durations and predecessor dependencies
- **Read-only Validation** — Lock the table after validation and display successors alongside predecessors
- **Critical Path Calculation** — Forward & backward pass using Kahn's topological sort algorithm
- **Results Table** — View per-task metrics: earliest/latest start & finish dates, total float, and free float
- **Gantt Diagram** — Visual timeline with dual-bar rendering (early vs. late dates) and critical path highlighted
- **Cycle Detection** — Throws an error if cyclic dependencies are found in the task graph

---

## Tech Stack

| Layer       | Technology                          |
|-------------|-------------------------------------|
| Framework   | [Angular 20](https://angular.dev/)  |
| Language    | TypeScript 5.8                      |
| Styling     | SCSS + [Tailwind CSS v4](https://tailwindcss.com/) |
| Icons       | Font Awesome 7                      |
| Testing     | Karma + Jasmine                     |
| Build Tool  | Angular CLI / ESBuild               |

---

## Project Structure

```
ord-gantt-ro-app/
├── src/
│   ├── app/
│   │   ├── features/
│   │   │   ├── task-input-table/     # Task entry form (editable + read-only modes)
│   │   │   ├── task-container/       # Host component orchestrating the workflow
│   │   │   ├── gantt-diagram/        # Gantt chart visualization
│   │   │   └── tab-results/          # Results table (floats, critical path)
│   │   ├── shared/
│   │   │   ├── models/
│   │   │   │   └── task-model.ts     # Task & TaskResult interfaces
│   │   │   ├── services/
│   │   │   │   └── critical-path.service.ts  # CPM algorithm
│   │   │   ├── layout/               # App shell / layout component
│   │   │   └── ui/                   # Reusable UI components
│   │   ├── app.routes.ts
│   │   └── app.config.ts
│   ├── styles/
│   └── index.html
├── prototype.html                    # Standalone HTML prototype
├── angular.json
├── package.json
└── tsconfig.json
```

---

## Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **npm** ≥ 9.x
- **Angular CLI** ≥ 20

```bash
npm install -g @angular/cli
```

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-username>/ord-gantt-ro-app.git
cd ord-gantt-ro-app

# Install dependencies
npm install
```

### Running the Development Server

```bash
npm start
# or
ng serve
```

Navigate to `http://localhost:4200`. The app will automatically reload on file changes.

### Running Tests

```bash
npm test
```

### Building for Production

```bash
npm run build
```

Output is placed in the `dist/` directory.

---

## Critical Path Algorithm

The `CriticalPathService` implements the standard CPM workflow:

1. **Topological Sort** (Kahn's algorithm) — determines task processing order
2. **Forward Pass** — computes `earliestStart` and `earliestFinish` for each task
3. **Backward Pass** — computes `latestStart` and `latestFinish` from project end
4. **Float Calculation**:
   - `totalFloat = latestStart − earliestStart`
   - `freeFloat = min(successors.earliestStart) − earliestFinish`
5. **Critical Path** — tasks where `totalFloat === 0`

---

## Data Model

```typescript
interface Task {
  id: string;           // e.g. "A", "B", "T1"
  duration: number;     // duration in days
  predecessors: string[];
}

interface TaskResult extends Task {
  earliestStart:  number;
  earliestFinish: number;
  latestStart:    number;
  latestFinish:   number;
  totalFloat:     number;
  freeFloat:      number;
  isCritical:     boolean;
}
```

---
