# LifeFlow — organize your whole life

LifeFlow is a web app that helps people organize their whole life in one place: study, work, tasks, goals, notes, money, mood, sleep and life-changing marathons.

UI/UX final project — Stage 7 (Design-to-Code). The code follows the Figma design 1:1.

- **Live demo:** https://medetbekk.github.io/lifeflow-web/
- **Figma (UI Kit, screens, prototype with Variables):** https://www.figma.com/design/3Izsknp0gPSE8PuPSaA4dF
- **FigJam (user flows):** https://www.figma.com/board/MiS3X4CNsnEAYBkS1hMpni

## Demo accounts

| Role | Email | Password |
|---|---|---|
| User | alex@lifeflow.app | lifeflow123 |
| Admin | admin@lifeflow.app | admin123 |

You can also create your own account on the Sign up page.

## Features

| Section | What works |
|---|---|
| Landing, Sign up, Log in | Validation and error states, demo accounts, roles (user / admin) |
| Dashboard | Today's progress, today's tasks, schedule, mood check-in, marathon challenges, money / sleep / goal widgets |
| Calendar | Day, Week and Month views, previous / next / today, add an event by clicking a time slot, edit and delete events, category filter |
| Tasks | Today / Upcoming / Overdue / Done / All tabs, category filter, add, edit, complete, delete (with confirm modal), priority |
| Goals | Goals with steps, progress bar, add / edit / delete |
| Mind | Quick notes (Idea, Wish, Plan, Worry), filter, turn a note into a task or a goal |
| Money | Monthly budget, expenses and income, spending by category, month switch, over-budget warning |
| Marathons | Join a marathon, today's 3 challenges, streak, progress, 6-month plan by weeks |
| Mood & Sleep | Mood, bedtime and wake-up time, diary, weekly sleep chart and mood list |
| Search | Search in tasks, events, notes and goals |
| Admin panel | Overview statistics, create / edit / publish / hide / delete marathons, users list (no private data) |
| Settings | Profile name, light / dark theme, reset demo data, log out |

Also: notifications (overdue tasks, today's events), "+ New" quick-add menu, light and dark themes, responsive layout (desktop, tablet, phone), keyboard support and visible focus.

## Tech stack

- **React 19 + TypeScript + Vite**
- **React Router** (HashRouter — works on GitHub Pages)
- **Zustand** for state, saved in the browser (localStorage)
- Plain CSS with design tokens (no UI library)

## Run on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev        # open the link it shows, e.g. http://localhost:5173
npm run build      # production build in dist/
npm run build:docs # build and copy to docs/ for GitHub Pages
```

## Project structure

```
src/
  styles/tokens.css     Design tokens = Figma Variables (colors Light/Dark, spacing, radius, shadows)
  styles/global.css     UI Kit components in CSS (button, input, card, chip, modal, calendar...)
  types/index.ts        Data models (Task, CalendarEvent, Goal, Note, Transaction, Marathon...)
  data/seed.ts          Demo data and demo accounts
  store/useAppStore.ts  All data and actions (the only place where data changes)
  lib/                  Helpers: dates, marathon logic, formatting
  components/ui/        UI Kit: Button, TextField, Select, Radio, Checkbox, Modal, Tabs, ProgressBar, Chip, Icon, Toast
  components/layout/    Sidebar, Topbar, page layouts, route protection, quick add
  components/features/  Task item, forms (task, event, transaction, note)
  pages/                One file per screen (Dashboard, Calendar, Tasks, Goals, Mind, Money, Marathons, MoodSleep...)
  pages/admin/          Admin panel
```

## How Figma connects to the code

- Every Figma variable has the same name in CSS: Figma `color/bg/primary` → CSS `var(--color-bg-primary)`, `spacing/md` → `var(--spacing-md)`.
- Dark mode in Figma is a variable mode. In code it is `[data-theme="dark"]` with the same variable names and new values.
- Figma components (Button, Input, Dropdown, Radio, Checkbox, Task card, Category chip, Progress bar, Modal, Nav item, Sidebar) are React components with the same variants and states.
- Figma prototype variables (`isLoggedIn`, `tasksDone`, `progress`, `mood`, `isDark`) are values in the app store.

## Next steps (backend)

All data changes go through the actions in `src/store/useAppStore.ts`. To add a real server (for example Node.js + Express + PostgreSQL):

1. Create an API with the same models as in `src/types/index.ts` (`/api/tasks`, `/api/events`, ...).
2. Replace the bodies of the store actions with `fetch()` calls to the API.
3. Move login to the server (hash passwords on the server, use sessions or JWT).

The pages and components do not need to change.

**Note:** in this version passwords and data are saved only in your browser. It is a demo, not a secure login.

## Credits

- Font: Inter (Fontsource)
- Icons: based on the Lucide icon set (ISC license)
- AI tools (Claude) were used to help with the design and the code. The author reviewed the code and can explain it.
