import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeToRequests, assignVolunteerToRequest, completeTask } from '../services/requestService';
import { incrementTasksCompleted } from '../services/userService';
import { logActivity } from '../services/activityService';
import { haversineDistance } from '../utils/haversine';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ActivityFeed from '../components/ActivityFeed';

const URGENCY_COLORS = { high: 'danger', medium: 'warning', low: 'success' };
const URGENCY_ORDER = { high: 0, medium: 1, low: 2 };

export default function VolunteerDashboard() {
  const { user, userProfile } = useAuth();
  const [requests, setRequests] = useState([]);
  const [tab, setTab] = useState('available');
  const [loadingAction, setLoadingAction] = useState(null);

  useEffect(() => {
    let unsub = () => {};
    try {
      unsub = subscribeToRequests(setRequests);
    } catch (err) {
      console.error('Failed to subscribe to requests:', err);
    }
    return () => { try { unsub(); } catch(e) {} };
  }, []);

  const uid = user?.uid || '';
  const vLoc = userProfile?.location || {};

  const availableRequests = useMemo(() => {
    if (!Array.isArray(requests)) return [];
    return requests
      .filter(r => r && r.status !== 'completed' && !(r.assignedVolunteers || []).includes(uid))
      .map(r => {
        const rLoc = r.location || {};
        const dist = haversineDistance(vLoc.lat, vLoc.lng, rLoc.lat, rLoc.lng);
        return { ...r, distance: dist };
      })
      .sort((a, b) => {
        const urgDiff = (URGENCY_ORDER[a.urgency] ?? 2) - (URGENCY_ORDER[b.urgency] ?? 2);
        if (urgDiff !== 0) return urgDiff;
        return (a.distance || 0) - (b.distance || 0);
      });
  }, [requests, uid, vLoc.lat, vLoc.lng]);

  const myTasks = useMemo(() => {
    if (!Array.isArray(requests)) return [];
    return requests.filter(r => r && (r.assignedVolunteers || []).includes(uid));
  }, [requests, uid]);

  const handleAccept = async (request) => {
    if (!request?.id || !uid) return;
    setLoadingAction(request.id);
    try {
      await assignVolunteerToRequest(request.id, uid);
      await logActivity({ type: 'task_accepted', message: `✋ Volunteer accepted task: "${request.title || 'Untitled'}"`, userId: uid, requestId: request.id });
    } catch (err) {
      console.error('Accept error:', err);
    }
    setLoadingAction(null);
  };

  const handleComplete = async (request) => {
    if (!request?.id || !uid) return;
    setLoadingAction(request.id + '_complete');
    try {
      await completeTask(request.id);
      await incrementTasksCompleted(uid);
      await logActivity({ type: 'task_completed', message: `✅ Task completed: "${request.title || 'Untitled'}"`, userId: uid, requestId: request.id });
    } catch (err) {
      console.error('Complete error:', err);
    }
    setLoadingAction(null);
  };

  const tabs = [
    { id: 'available', label: `✋ Available (${availableRequests.length})` },
    { id: 'my-tasks', label: `📌 My Tasks (${myTasks.length})` },
    { id: 'feed', label: '📡 Activity Feed' },
  ];

  return (
    <div className="space-y-6">
      {/* Status bar */}
      <GlassCard className="p-4!">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Welcome, Volunteer</h2>
            <p className="text-sm text-dark-400">{userProfile?.email || user?.email || 'User'} • Tasks completed: {userProfile?.tasksCompleted || 0}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(userProfile?.skills || []).map(s => (
              <Badge key={s} color="primary">{s}</Badge>
            ))}
            {(userProfile?.skills || []).length === 0 && <Badge color="neutral">No skills set</Badge>}
          </div>
        </div>
      </GlassCard>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-2 overflow-x-auto">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-t-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${tab === t.id ? 'bg-white/10 text-white' : 'text-dark-400 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'available' && (
        <div className="space-y-4">
          {availableRequests.length === 0 ? (
            <GlassCard>
              <div className="text-center py-8">
                <span className="text-4xl mb-4 block">📋</span>
                <p className="text-dark-300 font-medium">No tasks available right now</p>
                <p className="text-dark-500 text-sm mt-1">New crisis requests will appear here in real-time.</p>
              </div>
            </GlassCard>
          ) : (
            availableRequests.map(r => (
              <GlassCard key={r.id} className="p-4!">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold mb-1">{r.title || 'Untitled'}</h4>
                    {r.description && <p className="text-sm text-dark-400 mb-2">{r.description}</p>}
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge color={URGENCY_COLORS[r.urgency] || 'neutral'}>{(r.urgency || 'medium').toUpperCase()}</Badge>
                      <Badge color="neutral">{r.type || 'rescue'}</Badge>
                      <Badge color="neutral">📍 {!r.distance || r.distance === Infinity ? '?' : `${Math.round(r.distance)}km`}</Badge>
                    </div>
                    <p className="text-xs text-dark-500">👥 {(r.assignedVolunteers || []).length}/{r.volunteersNeeded || 1} volunteers</p>
                  </div>
                  <Button size="sm" onClick={() => handleAccept(r)} loading={loadingAction === r.id}>Accept</Button>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {tab === 'my-tasks' && (
        <div className="space-y-4">
          {myTasks.length === 0 ? (
            <GlassCard>
              <div className="text-center py-8">
                <span className="text-4xl mb-4 block">📌</span>
                <p className="text-dark-300 font-medium">No accepted tasks yet</p>
                <p className="text-dark-500 text-sm mt-1">Accept tasks from the Available tab to get started.</p>
              </div>
            </GlassCard>
          ) : (
            myTasks.map(r => (
              <GlassCard key={r.id} className="p-4!">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold mb-1">{r.title || 'Untitled'}</h4>
                    {r.description && <p className="text-sm text-dark-400 mb-2">{r.description}</p>}
                    <div className="flex flex-wrap gap-2 mb-2">
                      <Badge color={URGENCY_COLORS[r.urgency] || 'neutral'}>{(r.urgency || 'medium').toUpperCase()}</Badge>
                      <Badge color={r.status === 'completed' ? 'success' : 'primary'}>{(r.status || 'assigned').toUpperCase()}</Badge>
                    </div>
                    {r.allocationExplanations?.[uid] && (
                      <div className="mt-2 p-2 rounded-lg bg-primary-500/10 border border-primary-500/20">
                        <p className="text-xs text-primary-300">📎 {r.allocationExplanations[uid]}</p>
                      </div>
                    )}
                  </div>
                  {r.status !== 'completed' && (
                    <Button variant="success" size="sm" onClick={() => handleComplete(r)} loading={loadingAction === r.id + '_complete'}>Complete</Button>
                  )}
                </div>
              </GlassCard>
            ))
          )}
        </div>
      )}

      {tab === 'feed' && <ActivityFeed />}
    </div>
  );
}
