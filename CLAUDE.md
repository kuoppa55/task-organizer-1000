# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Sticky Note Task Manager - A React/TypeScript web app that manages tasks as sticky notes and syncs with Google Calendar to deal tasks into focused work sessions based on calendar themes.

## Commands

```bash
npm run dev      # Start development server (Vite)
npm run build    # Type check with tsc, then build with Vite
npm run lint     # Run ESLint
npm run preview  # Preview production build
```

## Architecture

### Core Concept: Theme-Based Task Dealing

The app matches calendar events to "themes" (Coding, Writing, Creative, etc.) via keyword mappings. When a calendar block starts, the "dealer" algorithm selects tasks matching that theme to fill the available time.

### State Management

- **Zustand store** (`src/store/noteStore.ts`): Single store with persisted state for notes, projects, themes, keyword mappings, and session data
- State is persisted to localStorage under key `sticky-note-storage`

### Key Data Flow

1. `useCalendarSync` hook polls Google Calendar for the current event
2. `themeMapper.ts` matches event title to a theme via keyword substring matching
3. `dealer.ts` selects notes using weighted scoring (priority, recency, project diversity) and fills time bucket
4. `useDealer` hook orchestrates dealing and session lifecycle

### Directory Structure

```
src/
├── api/           # Google Calendar API integration
├── components/
│   ├── common/    # Reusable UI (Button, Modal)
│   ├── desk/      # Main view components (Desk, NoteGrid, StickyNote)
│   ├── session/   # Session management (ActiveBlock, ThemeSelector)
│   └── settings/  # Settings modal and sub-panels
├── config/        # Default themes, projects, keyword mappings
├── hooks/         # Custom hooks (useNotes, useDealer, useCalendarSync)
├── logic/         # Pure business logic (dealer algorithm, theme mapper, calendar sync)
├── store/         # Zustand store definition
└── types/         # TypeScript interfaces
```

### Key Types

- `StickyNote`: Task with content, theme, project, priority (1-5), estimated minutes, status, session history
- `Session`: Active work session with theme, target minutes, dealt note IDs
- `DealerConfig`: Parameters for the dealing algorithm (theme, target time, priority weight, diversity)

## Environment Variables

```
VITE_GOOGLE_CLIENT_ID  # Google OAuth client ID for Calendar integration
```

### Maintenance Rules

- Update this file only if:
    - A new architectural pattern is introduced (e.g., switching from standard functions to a Factory pattern).
    - A new permanent library or dependency is added.
    - A core command (build, test, lint) has changed.
    - You discover a "gotcha" that caused more than 2 failed attempts to fix.
- Do NOT update for:
    - Bug fixes that don't change the underlying logic.
    - Documentation-only changes.
    - Minor refactors or variable renaming.

### Development Worflow

1. Plan: Propose the change before writing code
2. Execute: Implement the feature or fix
3. Verify: Run relevant tests
4. Document: If the change meets the "Update Triggers" criteria above, update Claude.md before finalizing the session