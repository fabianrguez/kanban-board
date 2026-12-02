<p align="center">
  <img src="https://raw.githubusercontent.com/fabianrguez/kanban-board/main/assets/logo.svg" alt="Kanban Board" width="96" height="96" />
</p>

<h1 align="center">Kanban Board</h1>

<p align="center">
  A customizable Kanban board for React and vanilla JS, styled with Tailwind CSS v4.
</p>

Drop a task board (columns with draggable cards) into your app: project management, pipelines, issue tracking… It handles the UI and the state; **you decide where to store it**.

## Packages

| Package | Description |
|---|---|
| [`@fabianrguez/kanban-react`](https://github.com/fabianrguez/kanban-board/tree/main/packages/kanban) | React component (dnd-kit). |
| [`@fabianrguez/kanban-vanilla`](https://github.com/fabianrguez/kanban-board/tree/main/packages/vanilla) | Framework-free version built on `@dnd-kit/dom`: `createKanban(element, options)`. |
| [`@fabianrguez/kanban-core`](https://github.com/fabianrguez/kanban-board/tree/main/packages/core) | State and logic with no UI or framework: store, `boardUtils`, types, labels. |
| [`@fabianrguez/kanban-storage`](https://github.com/fabianrguez/kanban-board/tree/main/packages/storage) | Persistence adapters (localStorage, sessionStorage, IndexedDB) and React hooks (`@fabianrguez/kanban-storage/react`). |

The repo also contains `apps/demo` (React demo) and `apps/docs` (Astro Starlight documentation).

## Installation

```bash
npm install @fabianrguez/kanban-react
```

## Usage

```tsx
import { KanbanBoard } from "@fabianrguez/kanban-react";
import { useLocalStorage } from "@fabianrguez/kanban-storage/react";

<KanbanBoard defaultBoard={board} storage={useLocalStorage("my-board")} />
```

In your CSS (Tailwind v4), add the package as a source so Tailwind generates its classes:

```css
@import "tailwindcss";
@source "../node_modules/@fabianrguez/kanban-react/dist";
```

## Main props

| Prop | Description |
|---|---|
| `board` / `onChange` | Controlled mode |
| `defaultBoard` / `storage` | Uncontrolled mode (+ persistence with an adapter from `@fabianrguez/kanban-storage` or your own) |
| `onCardMove`, `onColumnMove`, `onCardAdd/Edit/Remove`, `onColumnAdd/Edit/Remove` | Events |
| `renderCard`, `renderColumnHeader`, `renderEmptyColumn`, `renderAddCard` | Render props |
| `className`, `classNames` | Per-slot classes (merged with `tailwind-merge`, yours win) |
| `labels` | UI texts (i18n), English by default |
| `allowAddCard`, `allowAddColumn`, `allowEdit`, `allowRemove` | Flags, `false` by default (opt-in) |
| `disableDrag` | Disables dragging (`false` by default) |

`classNames` slots: `board, column, columnHeader, columnTitle, columnBody, card, cardTitle, cardDescription, button, input, addCard, addColumn`.
Draggable elements expose `data-dragging`, so you can style them with `data-[dragging]:`.
`boardUtils` exports the pure state functions (`moveCard`, `moveColumn`, …) for controlled mode.

## Development

```bash
npm install
npm run dev       # demo (:5173)
npm run dev:docs  # documentation (:5174)
npm test          # library tests
npm run build     # build libraries, demo and docs
```

## Documentation and languages

`apps/docs` (Astro Starlight) is available in English (`/en`) and Spanish (`/es`). To add a language, add an entry to `locales` in `apps/docs/astro.config.mjs`, create `apps/docs/src/content/docs/<code>/` and translate the pages (missing ones fall back to the default language). To translate the board's own texts, use the `labels` prop.

## Releasing

Releases are automated with [release-please](https://github.com/googleapis/release-please). Use [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `feat!:`) on `main`; a release PR with versions and changelogs is opened automatically, and merging it publishes the packages to npm.

## License

MIT
