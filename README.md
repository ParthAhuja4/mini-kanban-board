# Mini Kanban Board

![Next.js](https://img.shields.io/badge/Next.js-App_Router-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-Functional_Components-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict_Typing-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-Utility_First-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-State_Management-4B2E83?style=for-the-badge)
![dnd-kit](https://img.shields.io/badge/dnd--kit-Drag_&_Drop-0F172A?style=for-the-badge)

## 1. Project Overview

This project is a polished Trello-like Mini Kanban Board built for a Next.js intern assignment. It maps a straightforward workflow across three production-style stages, `Pending`, `In Progress`, and `Completed`, allowing tasks to be created, updated, deleted, searched, and moved with a fast, local-first user experience.

The implementation focuses on clean component boundaries, type-safe data modeling, and responsive UI behavior so the board feels lightweight to use while still reflecting strong frontend engineering discipline.

## 2. Tech Stack & Tools

- `Next.js (App Router)` for route-level structure, layout composition, metadata handling, and modern React-first rendering patterns.
- `React (Functional Components)` for modular UI composition, reusable interaction flows, and hook-based stateful behavior.
- `Tailwind CSS` for fast, consistent styling with utility-driven composition and a maintainable design system approach.
- `TypeScript` for strict typing across cards, board columns, form payloads, and status-driven business logic.

## 3. Key Features

- `Create`: Add new task cards through a dedicated modal flow with form validation and trimmed inputs.
- `Read / View`: Visualize cards across the three workflow columns with clear status labeling and card metadata structure.
- `Update / Edit`: Edit existing cards through a reusable modal that pre-fills the selected card state.
- `Delete`: Remove cards through a dedicated confirmation modal to prevent accidental destructive actions.
- `Move Cards Across Columns`: Cards can be repositioned within the same column or transferred across columns using drag-and-drop logic, with drop targets supporting both column-level and card-level placement.

## 4. Technical Architecture & Decisions

This project was intentionally structured to reflect a clean, scalable frontend architecture rather than a single-file demo. Responsibilities are split across `app`, `components`, `store`, `lib`, and `types`, which keeps rendering logic, state transitions, utilities, and data contracts isolated and easier to maintain.

- `Server vs. Client Components`: The App Router shell stays server-first by default through files like `app/layout.tsx` and `app/page.tsx`, which is a strong fit for route composition and metadata. Interactivity is pushed into client components such as the Kanban board, modals, and drag-and-drop layers because those features depend on hooks, browser APIs, and immediate UI feedback. This separation keeps the entry layer lean while reserving client rendering only for surfaces that truly need it.
- `State Management`: Card state is managed centrally with Zustand in `store/useKanbanStore.ts`, which keeps CRUD actions and movement logic in one predictable place instead of scattering mutations across components. The store models the board as typed status-based columns, exposes explicit actions like `addCard`, `updateCard`, `deleteCard`, and `moveCard`, and uses persistence middleware so board state survives refreshes. This gives the UI a simple read/write contract and makes transitions across columns deterministic.
- `UI/UX Handling`: Loading and empty states were treated as first-class UX concerns. At the route level, `app/loading.tsx` provides a polished skeleton experience. After mount, a dedicated hydration skeleton prevents layout flicker while persisted board data is restored from local storage. Empty states are handled both per-column and at the global search level, so the interface always communicates what is happening instead of leaving blank space. Search input also uses `useDeferredValue` to keep filtering responsive without making the typing experience feel heavy.

From an engineering perspective, a few decisions were especially intentional:

- `Typed domain modeling`: `KanbanStatus`, `KanbanCard`, and `BoardColumns` make board behavior explicit and reduce edge-case bugs around invalid states.
- `Local-first architecture`: Persistence is implemented with Zustand middleware and `localStorage`, which keeps the board usable without backend setup while still mimicking a real product flow.
- `Optimistic interaction design`: CRUD and move operations update the interface immediately, while a lightweight sync indicator communicates background persistence behavior for a more production-like UX.
- `Composable UI primitives`: The modal layer is abstracted into a reusable `Modal` component, allowing create, edit, and delete flows to share accessibility and layout behavior cleanly.
- `Scalable drag-and-drop`: `dnd-kit` is used with sortable and droppable contexts so the move logic supports both reordering and cross-column transitions without coupling that behavior to the visual layout.

## 5. Bonus Features Implemented

- `Drag & Drop`: Implemented with `dnd-kit` for smooth card reordering and cross-column movement.
- `Data Persistence`: Board state is persisted in the browser using Zustand `persist` middleware and `localStorage`.
- `Optimistic UI`: Updates are reflected instantly in the interface, paired with a sync status badge for feedback.
- `Search / Filter`: Cards can be filtered by title or description with a responsive deferred search input.

## 6. Local Setup Instructions

```bash
git clone https://github.com/ParthAhuja4/mini-kanban-board.git
cd mini-kanban-board
npm install
npm run dev
```

Open `http://localhost:3000` in your browser to view the project locally.

## 7. Links

- `GitHub Repository`: https://github.com/ParthAhuja4/mini-kanban-board
- `Deployed Live Link`: https://parth-kanban-board.vercel.app
