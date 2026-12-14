// =========================================================
// Data models of LifeFlow.
// When a backend is added later, the API should return these same shapes.
// =========================================================

export type Category = 'Study' | 'Life' | 'Work' | 'Self-dev';
export type Priority = 'Low' | 'Medium' | 'High';
export type Mood = 'Bad' | 'Low' | 'Okay' | 'Good' | 'Great';
export type NoteType = 'Idea' | 'Wish' | 'Plan' | 'Worry';
export type Role = 'user' | 'admin';
export type Theme = 'light' | 'dark';

/** Dates are stored as local "YYYY-MM-DD" strings, times as "HH:MM". */
export type ISODate = string;

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  category: Category;
  priority: Priority;
  dueDate: ISODate | null;
  dueTime: string | null;
  done: boolean;
  createdAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: ISODate;
  start: string;
  end: string;
  category: Category;
  place: string;
}

export interface GoalStep { id: string; title: string; done: boolean; }
export interface Goal {
  id: string;
  title: string;
  area: string;
  deadline: ISODate | null;
  steps: GoalStep[];
  createdAt: string;
}

export interface Note {
  id: string;
  type: NoteType;
  text: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  kind: 'expense' | 'income';
  amount: number;
  category: string;
  date: ISODate;
  note: string;
}

export interface DayLog {
  date: ISODate;
  mood?: Mood;
  diary?: string;
  bedtime?: string;   // "23:40"
  wakeTime?: string;  // "07:00"
}

export interface MarathonWeek { title: string; tasks: string[]; }
export interface Marathon {
  id: string;
  title: string;
  description: string;
  durationDays: number;
  weeks: MarathonWeek[];
  status: 'Live' | 'Draft';
  createdAt: string;
}

export interface MarathonProgress {
  marathonId: string;
  joinedAt: ISODate;
  /** date -> indexes of the daily tasks that are done */
  completed: Record<ISODate, number[]>;
}

/** Everything that belongs to one user. */
export interface UserData {
  tasks: Task[];
  events: CalendarEvent[];
  goals: Goal[];
  notes: Note[];
  transactions: Transaction[];
  monthlyBudget: number;
  dayLogs: Record<ISODate, DayLog>;
  marathons: MarathonProgress[];
}
