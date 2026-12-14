// =========================================================
// Demo data. Dates are relative to today, so the demo always looks "alive".
// Demo accounts:  alex@lifeflow.app / lifeflow123  (user)
//                 admin@lifeflow.app / admin123    (admin)
// =========================================================
import type { DayLog, Marathon, User, UserData } from '../types';
import { addDays, startOfWeek, todayISO } from '../lib/date';

export const DEMO_USER_ID = 'u-alex';
export const DEMO_ADMIN_ID = 'u-admin';

export const seedUsers: User[] = [
  { id: DEMO_USER_ID, name: 'Alex Kim', email: 'alex@lifeflow.app', role: 'user', createdAt: '2026-09-01', passwordHash: 'b76706f0a93b2ef55c0b94a8a8487475a11f58f6b41d85e19031aa487711a30e' },
  { id: DEMO_ADMIN_ID, name: 'Admin', email: 'admin@lifeflow.app', role: 'admin', createdAt: '2026-09-01', passwordHash: '66897e37978c2daf9b6430275cffdd2789f22b9beae1d1f91147006a0092f25e' },
];

const sixMonthThemes: [string, string[]][] = [
  ['Morning routine', ['Wake up before 8:00', 'Drink a glass of water', 'Plan your day in LifeFlow']],
  ['Healthy sleep', ['Go to bed before 23:30', 'No phone 1 hour before sleep', 'Write how you slept']],
  ['Control your money', ['Add all expenses today', 'Do not buy one thing you do not need', 'Check your budget']],
  ['Reading habit', ['Read 10 pages of a book', 'Drink 2 liters of water', 'No phone 1 hour before sleep']],
  ['Sport every day', ['Walk 6,000 steps', 'Do 15 minutes of exercise', 'Stretch before sleep']],
  ['Digital balance', ['1 hour without social media', 'Turn off extra notifications', 'Read instead of scrolling']],
  ['Learn something new', ['Study 30 minutes', 'Write 3 new things you learned', 'Watch one useful video']],
  ['Kindness and people', ['Call a family member', 'Say thank you to someone', 'Help a friend']],
  ['Healthy food', ['Eat a vegetable with every meal', 'No sugary drinks', 'Cook at home']],
  ['Focus and deep work', ['Work 50 minutes without breaks', 'Close all extra tabs', 'Finish your main task first']],
  ['Mindfulness', ['5 minutes of quiet breathing', 'Write what you feel', 'Go for a walk without your phone']],
  ['Plan your future', ['Write one big goal', 'Split it into steps', 'Do the first step']],
  ['Look back and grow', ['Read your old notes', 'Write what changed', 'Choose the next habit']],
];

export const seedMarathons: Marathon[] = [
  {
    id: 'm-6months', title: 'Change your life in 6 months', status: 'Live', createdAt: '2026-09-01', durationDays: 182,
    description: 'Every week you build one new habit with three small daily tasks. In six months your life looks different.',
    weeks: Array.from({ length: 26 }, (_, i) => {
      const [title, tasks] = sixMonthThemes[i % sixMonthThemes.length];
      return { title: i < 13 ? title : `${title} — level 2`, tasks };
    }),
  },
  {
    id: 'm-sport30', title: '30 days of sport', status: 'Live', createdAt: '2026-10-01', durationDays: 30,
    description: 'A short program for people who want to start moving every day.',
    weeks: [
      { title: 'Start easy', tasks: ['Walk 5,000 steps', '10 squats', 'Stretch 5 minutes'] },
      { title: 'More energy', tasks: ['Walk 7,000 steps', '20 squats', '1 minute plank'] },
      { title: 'Strong body', tasks: ['30 minutes of sport', '30 squats', '2 minutes plank'] },
      { title: 'New habit', tasks: ['40 minutes of sport', 'Healthy dinner', 'Sleep 8 hours'] },
      { title: 'Finish line', tasks: ['Run or walk 3 km', 'Stretch 10 minutes', 'Write how you feel'] },
    ],
  },
  {
    id: 'm-money21', title: 'Money control', status: 'Live', createdAt: '2026-10-15', durationDays: 21,
    description: 'Three weeks to understand where your money goes and start saving.',
    weeks: [
      { title: 'See your money', tasks: ['Add every expense', 'Check your balance', 'No food delivery'] },
      { title: 'Cut extra costs', tasks: ['Cancel one subscription', 'Cook at home', 'Compare prices before buying'] },
      { title: 'Start saving', tasks: ['Put 10% into savings', 'Plan next week budget', 'Write your money goal'] },
    ],
  },
  {
    id: 'm-detox', title: 'Digital detox', status: 'Draft', createdAt: '2026-12-01', durationDays: 14,
    description: 'Two weeks with less screen time.',
    weeks: [
      { title: 'Notice', tasks: ['Check your screen time', 'No phone at breakfast', 'Turn off 3 notifications'] },
      { title: 'Change', tasks: ['2 hours without phone', 'Delete one app', 'Read a paper book'] },
    ],
  },
];

export function createSeedData(): UserData {
  const t = todayISO();
  const mon = startOfWeek(t);
  const d = (n: number) => addDays(t, n);
  const w = (n: number) => addDays(mon, n);

  const dayLogs: Record<string, DayLog> = {};
  const moods = ['Good', 'Okay', 'Low', 'Good', 'Great', 'Good'] as const;
  const sleep: [string, string][] = [['23:30', '07:00'], ['00:30', '06:30'], ['01:00', '06:30'], ['23:45', '06:45'], ['23:00', '07:00'], ['23:15', '08:15']];
  for (let i = 6; i >= 1; i--) {
    const k = 6 - i;
    dayLogs[d(-i)] = { date: d(-i), mood: moods[k], bedtime: sleep[k][0], wakeTime: sleep[k][1] };
  }
  dayLogs[d(-1)].diary = 'Busy day, but good. I finished two tasks and walked with Aida.';
  dayLogs[t] = { date: t, bedtime: '23:40', wakeTime: '07:00' };

  // marathon: joined 22 days ago, almost every day done
  const completed: Record<string, number[]> = {};
  for (let i = 22; i >= 1; i--) if (i !== 15) completed[d(-i)] = [0, 1, 2];

  const ym = t.slice(0, 7);
  const inMonth = (day: number) => `${ym}-${String(Math.min(day, Number(t.slice(8)))).padStart(2, '0')}`;

  return {
    monthlyBudget: 150000,
    tasks: [
      { id: 't1', title: 'Morning workout', category: 'Life', priority: 'Medium', dueDate: t, dueTime: '07:00', done: true, createdAt: d(-1) },
      { id: 't2', title: 'Pay for internet', category: 'Life', priority: 'High', dueDate: t, dueTime: '10:00', done: true, createdAt: d(-2) },
      { id: 't3', title: 'Finish UX report', category: 'Study', priority: 'High', dueDate: t, dueTime: '18:00', done: false, createdAt: d(-3) },
      { id: 't4', title: 'Team call', category: 'Work', priority: 'Medium', dueDate: t, dueTime: '19:30', done: false, createdAt: d(-1) },
      { id: 't5', title: 'Read 10 pages', category: 'Self-dev', priority: 'Low', dueDate: d(1), dueTime: '21:00', done: false, createdAt: d(-1) },
      { id: 't6', title: 'Buy a gift for mom', category: 'Life', priority: 'Medium', dueDate: d(3), dueTime: null, done: false, createdAt: d(-4) },
      { id: 't7', title: 'Prepare for psychology test', category: 'Study', priority: 'High', dueDate: d(2), dueTime: '12:00', done: false, createdAt: d(-2) },
      { id: 't8', title: 'Clean my room', category: 'Life', priority: 'Low', dueDate: d(-1), dueTime: null, done: true, createdAt: d(-3) },
      { id: 't9', title: 'Send invoice to the manager', category: 'Work', priority: 'Medium', dueDate: d(-1), dueTime: null, done: false, createdAt: d(-5) },
    ],
    events: [
      { id: 'e1', title: 'UX Design lecture', date: t, start: '09:00', end: '10:30', category: 'Study', place: 'Room 204' },
      { id: 'e2', title: 'Lunch with Aida', date: t, start: '12:00', end: '13:00', category: 'Life', place: 'Cafe' },
      { id: 'e3', title: 'Part-time job', date: t, start: '14:00', end: '17:00', category: 'Work', place: 'Office' },
      { id: 'e4', title: 'English course', date: t, start: '19:00', end: '20:30', category: 'Self-dev', place: 'Online' },
      { id: 'e5', title: 'Math seminar', date: w(1), start: '10:00', end: '12:00', category: 'Study', place: 'Room 101' },
      { id: 'e6', title: 'Gym', date: w(1), start: '18:00', end: '19:00', category: 'Life', place: 'Sport club' },
      { id: 'e7', title: 'Psychology', date: w(2), start: '09:00', end: '10:00', category: 'Study', place: 'Room 305' },
      { id: 'e8', title: 'Part-time job', date: w(2), start: '15:00', end: '18:00', category: 'Work', place: 'Office' },
      { id: 'e9', title: 'UX project team', date: w(3), start: '11:00', end: '12:30', category: 'Study', place: 'Library' },
      { id: 'e10', title: 'Exam prep', date: w(4), start: '09:00', end: '11:00', category: 'Study', place: 'Library' },
      { id: 'e11', title: 'Part-time job', date: w(4), start: '16:00', end: '18:00', category: 'Work', place: 'Office' },
      { id: 'e12', title: 'Family lunch', date: w(5), start: '11:00', end: '13:00', category: 'Life', place: 'Home' },
      { id: 'e13', title: 'Online course', date: w(5), start: '17:00', end: '18:30', category: 'Self-dev', place: 'Udemy' },
      { id: 'e14', title: 'Weekly review', date: w(6), start: '10:00', end: '11:00', category: 'Self-dev', place: 'LifeFlow' },
    ],
    goals: [
      { id: 'g1', title: 'Pass IELTS with 7.0', area: 'Self-development', deadline: d(180), createdAt: d(-40), steps: [
        { id: 's1', title: 'Learn 500 words', done: true }, { id: 's2', title: 'Do 10 practice tests', done: true },
        { id: 's3', title: 'Speaking club every week', done: true }, { id: 's4', title: 'Book the exam', done: false }] },
      { id: 'g2', title: 'Save 300,000 KZT', area: 'Money', deadline: d(90), createdAt: d(-30), steps: [
        { id: 's5', title: 'Open a savings account', done: true }, { id: 's6', title: 'Save 50,000 every month', done: false },
        { id: 's7', title: 'No food delivery for a month', done: false }] },
      { id: 'g3', title: 'Run 5 km without stopping', area: 'Health', deadline: d(60), createdAt: d(-14), steps: [
        { id: 's8', title: 'Run 3 times a week', done: true }, { id: 's9', title: 'Buy running shoes', done: false },
        { id: 's10', title: 'Run 3 km', done: false }, { id: 's11', title: 'Run 5 km', done: false }] },
    ],
    notes: [
      { id: 'n1', type: 'Idea', text: 'Start a YouTube channel about student life', createdAt: d(0) },
      { id: 'n2', type: 'Plan', text: 'Visit grandma on Saturday and bring the photos', createdAt: d(-1) },
      { id: 'n3', type: 'Wish', text: 'Go to Japan next summer — save 50,000 KZT every month', createdAt: d(-2) },
      { id: 'n4', type: 'Worry', text: 'I am not ready for the UX exam. Make a study plan.', createdAt: d(-3) },
      { id: 'n5', type: 'Idea', text: 'An app for sharing books with classmates', createdAt: d(-4) },
    ],
    transactions: [
      { id: 'x1', kind: 'income', amount: 120000, category: 'Salary', date: inMonth(1), note: 'Part-time job' },
      { id: 'x2', kind: 'income', amount: 40000, category: 'Scholarship', date: inMonth(10), note: 'University' },
      { id: 'x3', kind: 'expense', amount: 35000, category: 'Food', date: inMonth(5), note: 'Groceries' },
      { id: 'x4', kind: 'expense', amount: 20000, category: 'Study', date: inMonth(8), note: 'Online course' },
      { id: 'x5', kind: 'expense', amount: 18000, category: 'Fun', date: inMonth(9), note: 'Cinema and cafe' },
      { id: 'x6', kind: 'expense', amount: 12000, category: 'Transport', date: inMonth(11), note: 'Bus card' },
      { id: 'x7', kind: 'expense', amount: 20000, category: 'Other', date: inMonth(12), note: 'Phone case and gifts' },
      { id: 'x8', kind: 'expense', amount: 1800, category: 'Fun', date: t, note: 'Coffee with friends' },
    ],
    dayLogs,
    marathons: [{ marathonId: 'm-6months', joinedAt: d(-22), completed }],
  };
}

export const emptyUserData = (): UserData => ({
  tasks: [], events: [], goals: [], notes: [], transactions: [], monthlyBudget: 100000, dayLogs: {}, marathons: [],
});
