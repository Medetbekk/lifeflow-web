import { useAppStore } from '../../store/useAppStore';
import { isFinished } from '../../lib/marathon';
import { todayISO } from '../../lib/date';

/** How many users joined / finished each marathon (computed from all users' data). */
export function useMarathonStats() {
  const { marathons, data } = useAppStore();
  const all = Object.values(data).flatMap(d => d.marathons);
  return marathons.map(m => {
    const ps = all.filter(p => p.marathonId === m.id);
    return {
      m,
      joined: ps.length,
      finished: ps.filter(p => isFinished(m, p)).length,
      activeToday: ps.filter(p => (p.completed[todayISO()]?.length ?? 0) > 0).length,
    };
  });
}
