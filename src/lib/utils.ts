import type { Category, Mood, NoteType, Priority } from '../types';

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export const CATEGORIES: Category[] = ['Study', 'Life', 'Work', 'Self-dev'];
export const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];
export const MOODS: Mood[] = ['Bad', 'Low', 'Okay', 'Good', 'Great'];
export const NOTE_TYPES: NoteType[] = ['Idea', 'Wish', 'Plan', 'Worry'];
export const EXPENSE_CATEGORIES = ['Food', 'Study', 'Transport', 'Fun', 'Health', 'Home', 'Other'];
export const INCOME_CATEGORIES = ['Salary', 'Scholarship', 'Gift', 'Other'];

/** Category -> CSS variables from the design tokens. */
export const catColor: Record<Category, string> = {
  Study: 'var(--color-category-study)',
  Life: 'var(--color-category-life)',
  Work: 'var(--color-category-work)',
  'Self-dev': 'var(--color-category-self-dev)',
};
export const catSoft: Record<Category, string> = {
  Study: 'color-mix(in srgb, var(--color-category-study) 16%, var(--color-bg-surface))',
  Life: 'color-mix(in srgb, var(--color-category-life) 16%, var(--color-bg-surface))',
  Work: 'color-mix(in srgb, var(--color-category-work) 16%, var(--color-bg-surface))',
  'Self-dev': 'color-mix(in srgb, var(--color-category-self-dev) 16%, var(--color-bg-surface))',
};
export const moodColor: Record<Mood, string> = {
  Bad: 'var(--color-status-error)',
  Low: 'var(--color-accent-coral)',
  Okay: 'var(--color-status-warning)',
  Good: 'var(--color-status-success)',
  Great: 'var(--color-category-self-dev)',
};
export const prioColor: Record<Priority, string> = {
  Low: 'var(--color-status-info)',
  Medium: 'var(--color-status-warning)',
  High: 'var(--color-status-error)',
};
export const noteStyle: Record<NoteType, { bg: string; }> = {
  Idea: { bg: 'var(--color-status-warning-soft)' },
  Wish: { bg: 'var(--color-status-info-soft)' },
  Plan: { bg: 'var(--color-status-success-soft)' },
  Worry: { bg: 'var(--color-status-error-soft)' },
};
export const expenseColors = ['var(--color-category-life)', 'var(--color-category-study)', 'var(--color-category-work)', 'var(--color-accent-coral)', 'var(--color-status-info)', 'var(--color-category-self-dev)', 'var(--color-text-disabled)'];

export const money = (n: number) => `${Math.round(n).toLocaleString('en-US')} KZT`;
export const pct = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);
export const initials = (name: string) => name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

/** SHA-256 hash for the demo login. A real backend must hash passwords on the server. */
export async function hashPassword(password: string): Promise<string> {
  try {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('lifeflow:' + password));
    return Array.from(new Uint8Array(bytes)).map(b => b.toString(16).padStart(2, '0')).join('');
  } catch {
    let h = 0;
    for (const c of 'lifeflow:' + password) h = (h * 31 + c.charCodeAt(0)) | 0;
    return 'x' + h.toString(16);
  }
}
