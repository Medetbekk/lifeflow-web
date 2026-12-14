// Figma component "Task card" (Status = Todo / Done).
import type { Task } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { relativeDay, todayISO } from '../../lib/date';
import { prioColor } from '../../lib/utils';
import { Icon } from '../ui/Icon';
import { CategoryChip } from '../ui/Bits';
import { IconButton } from '../ui/Button';

export function TaskItem({ task, onEdit, onDelete }: { task: Task; onEdit?: (t: Task) => void; onDelete?: (t: Task) => void }) {
  const toggleTask = useAppStore(s => s.toggleTask);
  const overdue = !task.done && task.dueDate !== null && task.dueDate < todayISO();
  const when = [relativeDay(task.dueDate), task.dueTime].filter(Boolean).join(', ');
  return (
    <div className={`task ${task.done ? 'done' : ''}`}>
      <button className={`check ${task.done ? 'on' : ''}`} onClick={() => toggleTask(task.id)} aria-label={`${task.done ? 'Mark as not done' : 'Mark as done'}: ${task.title}`} aria-pressed={task.done}>
        <Icon name="check" />
      </button>
      <button className="task-body" onClick={() => onEdit?.(task)} disabled={!onEdit} style={{ cursor: onEdit ? 'pointer' : 'default' }}>
        <span className="body-m strong task-title">{task.title}</span>
        <span className="task-meta">
          <span className="prio" style={{ background: prioColor[task.priority] }} title={`${task.priority} priority`} />
          <span className={`caption ${overdue ? 'error-text' : 'muted'}`}>{overdue ? `Overdue · ${when}` : when}</span>
          <CategoryChip category={task.category} />
        </span>
      </button>
      {(onEdit || onDelete) && (
        <div className="actions">
          {onEdit && <IconButton icon="edit" label={`Edit ${task.title}`} plain onClick={() => onEdit(task)} />}
          {onDelete && <IconButton icon="trash" label={`Delete ${task.title}`} plain className="danger-hover" onClick={() => onDelete(task)} />}
        </div>
      )}
    </div>
  );
}
