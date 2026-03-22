import { collection, getDocs, query, where, deleteDoc, doc, addDoc } from 'firebase/firestore';
import { db } from './firebase';
import { generateMockRequests, generateMockVolunteers } from '../utils/mockData';
import { runSmartAllocation } from '../utils/smartAllocation';
import { assignVolunteerToRequest } from './requestService';
import { logActivity } from './activityService';

export async function runSimulation() {
  const mockRequests = generateMockRequests(10);
  const mockVolunteers = generateMockVolunteers(8);

  await logActivity({ type: 'simulation', message: '🚀 Simulation started — generating mock data...' });

  // mock requests in Firestore
  const createdRequests = [];
  for (const req of mockRequests) {
    const docRef = await addDoc(collection(db, 'requests'), req);
    createdRequests.push({ id: docRef.id, ...req });
  }

  // mock volunteers in Firestore
  const createdVolunteers = [];
  for (const vol of mockVolunteers) {
    const volId = `sim_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    await addDoc(collection(db, 'users'), { ...vol, simId: volId });
    const snap = await getDocs(query(collection(db, 'users'), where('email', '==', vol.email)));
    if (!snap.empty) {
      createdVolunteers.push({ id: snap.docs[0].id, ...vol });
    }
  }

  await logActivity({ type: 'simulation', message: `📦 Created ${createdRequests.length} requests and ${createdVolunteers.length} volunteers`, isSimulated: true });

  // Run smart allocation
  const assignments = runSmartAllocation(createdVolunteers, createdRequests);

  for (const a of assignments) {
    await assignVolunteerToRequest(a.requestId, a.volunteerId, a.explanation);
    await logActivity({
      type: 'assignment',
      message: `🤖 Auto-assigned ${a.volunteerEmail} to "${a.requestTitle}" — ${a.explanation}`,
      requestId: a.requestId,
      userId: a.volunteerId,
      isSimulated: true,
    });
  }

  await logActivity({ type: 'simulation', message: `✅ Simulation complete — ${assignments.length} auto-assignments made`, isSimulated: true });

  return { requests: createdRequests.length, volunteers: createdVolunteers.length, assignments: assignments.length };
}

export async function resetSimulation() {
  await logActivity({ type: 'simulation', message: '🧹 Resetting simulation data...' });

  // Delete simulated requests
  const reqSnap = await getDocs(query(collection(db, 'requests'), where('isSimulated', '==', true)));
  for (const d of reqSnap.docs) {
    await deleteDoc(doc(db, 'requests', d.id));
  }

  // Delete simulated users
  const userSnap = await getDocs(query(collection(db, 'users'), where('isSimulated', '==', true)));
  for (const d of userSnap.docs) {
    await deleteDoc(doc(db, 'users', d.id));
  }

  // Delete simulated activity logs
  const actSnap = await getDocs(query(collection(db, 'activity_logs'), where('isSimulated', '==', true)));
  for (const d of actSnap.docs) {
    await deleteDoc(doc(db, 'activity_logs', d.id));
  }

  await logActivity({ type: 'simulation', message: '✅ Simulation data cleared' });

  return { deleted: reqSnap.size + userSnap.size + actSnap.size };
}
