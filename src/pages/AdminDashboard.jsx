import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { subscribeToRequests, createRequest, assignVolunteerToRequest, deleteRequest } from '../services/requestService';
import { getAvailableVolunteers } from '../services/userService';
import { logActivity } from '../services/activityService';
import { runSimulation, resetSimulation } from '../services/simulationService';
import { runSmartAllocation } from '../utils/smartAllocation';
import GlassCard from '../components/ui/GlassCard';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import ActivityFeed from '../components/ActivityFeed';
import Analytics from '../components/Analytics';
import MapView from '../components/MapView';

const URGENCY_COLORS = { high: 'danger', medium: 'warning', low: 'success' };
const STATUS_COLORS = { pending: 'warning', assigned: 'primary', completed: 'success' };

export default function AdminDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [simLoading, setSimLoading] = useState(false);
  const [allocLoading, setAllocLoading] = useState(false);
  const [tab, setTab] = useState('overview');

  // Form state
  const [form, setForm] = useState({ title: '', description: '', type: 'medical', urgency: 'medium', volunteersNeeded: 1, lat: '', lng: '' });

  useEffect(() => {
    const unsub = subscribeToRequests(setRequests);
    return () => unsub();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const req = await createRequest({
        ...form,
        volunteersNeeded: Number(form.volunteersNeeded) || 1,
        location: { lat: Number(form.lat) || 28.6139, lng: Number(form.lng) || 77.2090 },
      });
      await logActivity({ type: 'request_created', message: `📋 New request created: "${form.title}"`, userId: user?.uid, requestId: req.id });
      setForm({ title: '', description: '', type: 'medical', urgency: 'medium', volunteersNeeded: 1, lat: '', lng: '' });
      setShowCreate(false);
    } catch (err) {
      console.error('Create request error:', err);
    }
  };

  const handleSmartAllocation = async () => {
    setAllocLoading(true);
    try {
      const volunteers = await getAvailableVolunteers();
      const assignments = runSmartAllocation(volunteers, requests);
      for (const a of assignments) {
        await assignVolunteerToRequest(a.requestId, a.volunteerId, a.explanation);
        await logActivity({ type: 'assignment', message: `🤖 Auto-assigned ${a.volunteerEmail} to "${a.requestTitle}" — ${a.explanation}`, requestId: a.requestId, userId: a.volunteerId });
      }
      await logActivity({ type: 'info', message: `✅ Smart allocation complete — ${assignments.length} assignments made` });
    } catch (err) {
      console.error('Allocation error:', err);
    }
    setAllocLoading(false);
  };

  const handleSimulation = async () => {
    setSimLoading(true);
    try {
      const result = await runSimulation();
      console.log('Simulation result:', result);
    } catch (err) {
      console.error('Simulation error:', err);
    }
    setSimLoading(false);
  };

  const handleResetSim = async () => {
    setSimLoading(true);
    try {
      await resetSimulation();
    } catch (err) {
      console.error('Reset error:', err);
    }
    setSimLoading(false);
  };

  const tabs = [
    { id: 'overview', label: '📊 Overview' },
    { id: 'requests', label: '📋 Requests' },
    { id: 'map', label: '🗺️ Map' },
    { id: 'analytics', label: '📈 Analytics' },
  ];

  return (
    <div className="space-y-6">
      {/* Header actions */}
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={() => setShowCreate(true)}>+ New Request</Button>
        <Button variant="secondary" onClick={handleSmartAllocation} loading={allocLoading}>🤖 AI Based Smart Allocator</Button>
        <Button variant="secondary" onClick={handleSimulation} loading={simLoading}>🧪 Simulation Mode</Button>
        <Button variant="danger" size="sm" onClick={handleResetSim} loading={simLoading}>Reset Simulation</Button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/10 pb-2">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-t-xl text-sm font-medium transition-all cursor-pointer ${tab === t.id ? 'bg-white/10 text-white' : 'text-dark-400 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Analytics requests={requests} />
            <GlassCard>
              <h3 className="text-lg font-semibold mb-4">Recent Requests</h3>
              {requests.length === 0 ? (
                <p className="text-dark-400 text-sm">No requests yet.</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                  {requests.slice(0, 8).map(r => (
                    <RequestCard key={r.id} request={r} onDelete={deleteRequest} />
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
          <ActivityFeed />
        </div>
      )}

      {tab === 'requests' && (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <GlassCard><p className="text-dark-400">No requests found.</p></GlassCard>
          ) : (
            requests.map(r => <RequestCard key={r.id} request={r} onDelete={deleteRequest} showDetails />)
          )}
        </div>
      )}

      {tab === 'map' && <MapView requests={requests} />}

      {tab === 'analytics' && <Analytics requests={requests} />}

      {/* Create Request Modal */}
      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Create New Request">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="Title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required placeholder="e.g. Medical Emergency" />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-dark-300">Description</label>
            <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all" rows={3} placeholder="Describe the crisis..." />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-dark-300">Type</label>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50">
                <option value="medical">🏥 Medical</option>
                <option value="food">🍽️ Food</option>
                <option value="rescue">🚒 Rescue</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-sm font-medium text-dark-300">Urgency</label>
              <select value={form.urgency} onChange={e => setForm(f => ({ ...f, urgency: e.target.value }))} className="w-full px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary-500/50">
                <option value="low">🟢 Low</option>
                <option value="medium">🟡 Medium</option>
                <option value="high">🔴 High</option>
              </select>
            </div>
          </div>
          <Input label="Volunteers Needed" type="number" min="1" max="20" value={form.volunteersNeeded} onChange={e => setForm(f => ({ ...f, volunteersNeeded: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Latitude" type="number" step="any" value={form.lat} onChange={e => setForm(f => ({ ...f, lat: e.target.value }))} placeholder="28.6139" />
            <Input label="Longitude" type="number" step="any" value={form.lng} onChange={e => setForm(f => ({ ...f, lng: e.target.value }))} placeholder="77.2090" />
          </div>
          <Button type="submit" className="w-full">Create Request</Button>
        </form>
      </Modal>
    </div>
  );
}

function RequestCard({ request: r, onDelete, showDetails }) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try { await onDelete(r.id); } catch (e) { console.error(e); }
    setDeleting(false);
  };

  return (
    <GlassCard className="p-4!">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-sm truncate">{r.title || 'Untitled'}</h4>
            {r.isSimulated && <Badge color="neutral">SIM</Badge>}
          </div>
          <div className="flex flex-wrap gap-2 mb-2">
            <Badge color={URGENCY_COLORS[r.urgency]}>{(r.urgency || 'medium').toUpperCase()}</Badge>
            <Badge color={STATUS_COLORS[r.status]}>{(r.status || 'pending').toUpperCase()}</Badge>
            <Badge color="neutral">{r.type || 'rescue'}</Badge>
          </div>
          {showDetails && r.description && <p className="text-xs text-dark-400 mb-2">{r.description}</p>}
          <div className="flex items-center gap-4 text-xs text-dark-500">
            <span>👥 {(r.assignedVolunteers || []).length}/{r.volunteersNeeded || 1}</span>
            <span>📍 {r.location?.lat?.toFixed(2)}, {r.location?.lng?.toFixed(2)}</span>
          </div>
          {showDetails && r.allocationExplanations && Object.keys(r.allocationExplanations).length > 0 && (
            <div className="mt-2 p-2 rounded-lg bg-primary-500/10 border border-primary-500/20">
              <p className="text-xs font-medium text-primary-300 mb-1">📎 Allocation Notes:</p>
              {Object.entries(r.allocationExplanations).map(([vid, exp]) => (
                <p key={vid} className="text-xs text-dark-400">• {exp}</p>
              ))}
            </div>
          )}
        </div>
        <Button variant="danger" size="sm" onClick={handleDelete} loading={deleting}>✕</Button>
      </div>
    </GlassCard>
  );
}
