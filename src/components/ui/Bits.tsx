// Small UI Kit parts: Category chip, Progress bar, Tabs, Empty state.
import type { ReactNode } from 'react';
import type { Category } from '../../types';
import { catColor } from '../../lib/utils';
import { Icon, type IconName } from './Icon';

export function CategoryChip({ category, selected, onClick }: { category: Category; selected?: boolean; onClick?: () => void }) {
  const content = <><span className="dot" style={{ ['--dot' as string]: catColor[category] }} />{category}</>;
  return onClick
    ? <button type="button" className={`chip ${selected ? 'selected' : ''}`} onClick={onClick} aria-pressed={selected}>{content}</button>
    : <span className="chip">{content}</span>;
}

export function ProgressBar({ value, color, label }: { value: number; color?: string; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${v}%`, ...(color ? { ['--bar' as string]: color } : {}) }} />
    </div>
  );
}

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="tabs" role="tablist">
      {tabs.map(t => (
        <button key={t.id} role="tab" aria-selected={value === t.id} className={`tab ${value === t.id ? 'active' : ''}`} onClick={() => onChange(t.id)}>{t.label}</button>
      ))}
    </div>
  );
}

export function EmptyState({ icon, text, action }: { icon: IconName; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="brand"><Icon name={icon} size={28} /></span>
      <p className="body-m">{text}</p>
      {action}
    </div>
  );
}
