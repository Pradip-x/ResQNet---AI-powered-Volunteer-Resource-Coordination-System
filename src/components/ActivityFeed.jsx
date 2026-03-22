import { useEffect, useState } from 'react';
import { subscribeToActivities } from '../services/activityService';
import GlassCard from './ui/GlassCard';

const typeIcons = {
  request_created: '📋',
  task_accepted: '✋',
  task_completed: '✅',
  assignment: '🤖',
  simulation: '🧪',
  info: 'ℹ️',
};

export default function ActivityFeed() {
  const [activities, setActivities] = useState([]);

  useEffect(() => {
    const unsub = subscribeToActivities(setActivities, 15);
    return () => unsub();
  }, []);

  if (activities.length === 0) {
    return (
      <GlassCard>
        <h3 className="text-lg font-semibold mb-3">Live Activity Feed</h3>
        <p className="text-dark-400 text-sm">No recent activity yet.</p>
      </GlassCard>
    );
  }

  return (
    <GlassCard>
      <h3 className="text-lg font-semibold mb-4">Live Activity Feed</h3>
      <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
        {activities.map(a => (
          <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
            <span className="text-lg">{typeIcons[a.type] || 'ℹ️'}</span>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-dark-200">{a.message || 'Activity logged'}</p>
              <p className="text-xs text-dark-500 mt-0.5">
                {a.createdAt ? new Date(a.createdAt).toLocaleString() : '...'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
