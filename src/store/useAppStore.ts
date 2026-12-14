// =========================================================
// App store (Zustand). This is the ONLY place where data changes.
// Today it saves everything in localStorage (persist middleware).
// Later, a backend can be added by replacing the bodies of these actions
// with API calls (fetch('/api/tasks', ...)) — the pages will not change.
// =========================================================
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  CalendarEvent, Goal, Marathon, Note, Role, Task, Theme, Transaction, User, UserData, DayLog, ISODate,
} from '../types';
import { createSeedData, DEMO_USER_ID, emptyUserData, seedMarathons, seedUsers } from '../data/seed';
import { hashPassword, uid } from '../lib/utils';
import { todayISO } from '../lib/date';

type New<T extends { id: string }> = Omit<T, 'id'>;

interface AppState {
  users: User[];
  sessionUserId: string | null;
  theme: Theme;
  data: Record<string, UserData>;
  marathons: Marathon[];

  // auth
  signup: (name: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string; role?: Role }>;
  logout: () => void;
  updateProfile: (name: string) => void;

  // settings
  toggleTheme: () => void;
  setBudget: (amount: number) => void;
  resetDemo: () => void;

  // tasks
  addTask: (t: New<Task>) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  // events
  addEvent: (e: New<CalendarEvent>) => void;
  updateEvent: (id: string, patch: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  // goals
  addGoal: (g: New<Goal>) => void;
  updateGoal: (id: string, patch: Partial<Goal>) => void;
  toggleStep: (goalId: string, stepId: string) => void;
  deleteGoal: (id: string) => void;
  // notes
  addNote: (n: New<Note>) => void;
  deleteNote: (id: string) => void;
  // money
  addTransaction: (t: New<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  // mood & sleep
  saveDayLog: (date: ISODate, patch: Partial<DayLog>) => void;
  // marathons (user)
  joinMarathon: (marathonId: string) => void;
  leaveMarathon: (marathonId: string) => void;
  toggleMarathonTask: (marathonId: string, date: ISODate, index: number) => void;
  // marathons (admin)
  saveMarathon: (m: Marathon) => void;
  deleteMarathon: (id: string) => void;
}

const initialData = () => ({ [DEMO_USER_ID]: createSeedData() });

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => {
      /** Change the data of the user who is logged in. */
      const update = (fn: (d: UserData) => UserData) => {
        const id = get().sessionUserId;
        if (!id) return;
        set(s => ({ data: { ...s.data, [id]: fn(s.data[id] ?? emptyUserData()) } }));
      };

      return {
        users: seedUsers,
        sessionUserId: null,
        theme: 'light',
        data: initialData(),
        marathons: seedMarathons,

        // ---------- auth ----------
        async signup(name, email, password) {
          const e = email.trim().toLowerCase();
          if (get().users.some(u => u.email === e)) return { ok: false, error: 'An account with this email already exists.' };
          const user: User = { id: uid(), name: name.trim(), email: e, role: 'user', createdAt: todayISO(), passwordHash: await hashPassword(password) };
          set(s => ({ users: [...s.users, user], data: { ...s.data, [user.id]: emptyUserData() }, sessionUserId: user.id }));
          return { ok: true };
        },
        async login(email, password) {
          const user = get().users.find(u => u.email === email.trim().toLowerCase());
          if (!user || user.passwordHash !== (await hashPassword(password))) return { ok: false, error: 'Wrong email or password. Try again.' };
          set({ sessionUserId: user.id });
          return { ok: true, role: user.role };
        },
        logout: () => set({ sessionUserId: null }),
        updateProfile: name => set(s => ({ users: s.users.map(u => (u.id === s.sessionUserId ? { ...u, name } : u)) })),

        // ---------- settings ----------
        toggleTheme: () => set(s => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
        setBudget: amount => update(d => ({ ...d, monthlyBudget: amount })),
        resetDemo: () => set({ users: seedUsers, data: initialData(), marathons: seedMarathons, sessionUserId: DEMO_USER_ID }),

        // ---------- tasks ----------
        addTask: t => update(d => ({ ...d, tasks: [{ ...t, id: uid() }, ...d.tasks] })),
        updateTask: (id, patch) => update(d => ({ ...d, tasks: d.tasks.map(t => (t.id === id ? { ...t, ...patch } : t)) })),
        toggleTask: id => update(d => ({ ...d, tasks: d.tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t)) })),
        deleteTask: id => update(d => ({ ...d, tasks: d.tasks.filter(t => t.id !== id) })),

        // ---------- events ----------
        addEvent: e => update(d => ({ ...d, events: [...d.events, { ...e, id: uid() }] })),
        updateEvent: (id, patch) => update(d => ({ ...d, events: d.events.map(e => (e.id === id ? { ...e, ...patch } : e)) })),
        deleteEvent: id => update(d => ({ ...d, events: d.events.filter(e => e.id !== id) })),

        // ---------- goals ----------
        addGoal: g => update(d => ({ ...d, goals: [{ ...g, id: uid() }, ...d.goals] })),
        updateGoal: (id, patch) => update(d => ({ ...d, goals: d.goals.map(g => (g.id === id ? { ...g, ...patch } : g)) })),
        toggleStep: (goalId, stepId) => update(d => ({
          ...d, goals: d.goals.map(g => g.id !== goalId ? g : { ...g, steps: g.steps.map(s => (s.id === stepId ? { ...s, done: !s.done } : s)) }),
        })),
        deleteGoal: id => update(d => ({ ...d, goals: d.goals.filter(g => g.id !== id) })),

        // ---------- notes ----------
        addNote: n => update(d => ({ ...d, notes: [{ ...n, id: uid() }, ...d.notes] })),
        deleteNote: id => update(d => ({ ...d, notes: d.notes.filter(n => n.id !== id) })),

        // ---------- money ----------
        addTransaction: t => update(d => ({ ...d, transactions: [{ ...t, id: uid() }, ...d.transactions] })),
        deleteTransaction: id => update(d => ({ ...d, transactions: d.transactions.filter(t => t.id !== id) })),

        // ---------- mood & sleep ----------
        saveDayLog: (date, patch) => update(d => ({ ...d, dayLogs: { ...d.dayLogs, [date]: { ...d.dayLogs[date], ...patch, date } } })),

        // ---------- marathons (user) ----------
        joinMarathon: marathonId => update(d => d.marathons.some(m => m.marathonId === marathonId) ? d
          : ({ ...d, marathons: [...d.marathons, { marathonId, joinedAt: todayISO(), completed: {} }] })),
        leaveMarathon: marathonId => update(d => ({ ...d, marathons: d.marathons.filter(m => m.marathonId !== marathonId) })),
        toggleMarathonTask: (marathonId, date, index) => update(d => ({
          ...d,
          marathons: d.marathons.map(p => {
            if (p.marathonId !== marathonId) return p;
            const day = p.completed[date] ?? [];
            const next = day.includes(index) ? day.filter(i => i !== index) : [...day, index];
            return { ...p, completed: { ...p.completed, [date]: next } };
          }),
        })),

        // ---------- marathons (admin) ----------
        saveMarathon: m => set(s => ({ marathons: s.marathons.some(x => x.id === m.id) ? s.marathons.map(x => (x.id === m.id ? m : x)) : [m, ...s.marathons] })),
        deleteMarathon: id => set(s => ({ marathons: s.marathons.filter(m => m.id !== id) })),
      };
    },
    { name: 'lifeflow-store-v1', version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

// ---------- Handy hooks ----------
export const useCurrentUser = () => useAppStore(s => s.users.find(u => u.id === s.sessionUserId) ?? null);
const EMPTY = emptyUserData();
export const useData = () => useAppStore(s => (s.sessionUserId ? s.data[s.sessionUserId] ?? EMPTY : EMPTY));
