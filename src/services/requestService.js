import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, arrayUnion } from 'firebase/firestore';
import { db } from './firebase';

const REQ_COL = 'requests';

export async function createRequest(data) {
  return addDoc(collection(db, REQ_COL), {
    title: data.title || '',
    description: data.description || '',
    type: data.type || 'rescue',
    urgency: data.urgency || 'medium',
    volunteersNeeded: Number(data.volunteersNeeded) || 1,
    assignedVolunteers: data.assignedVolunteers || [],
    status: data.status || 'pending',
    location: data.location || { lat: 28.6139, lng: 77.2090 },
    createdAt: data.createdAt || new Date().toISOString(),
    isSimulated: data.isSimulated || false,
    allocationExplanations: data.allocationExplanations || {},
  });
}

export function subscribeToRequests(callback) {
  // First try with orderBy, fall back to unordered if index missing
  const q = query(collection(db, REQ_COL), orderBy('createdAt', 'desc'));
  return onSnapshot(q,
    (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      callback(data);
    },
    (err) => {
      console.warn('Ordered query failed, trying unordered:', err.message);
      // Fallback: no ordering (avoids index requirement)
      const fallback = collection(db, REQ_COL);
      return onSnapshot(fallback,
        (snap) => {
          const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          // Sort client-side
          data.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          callback(data);
        },
        (err2) => {
          console.error('Request subscription failed entirely:', err2);
          callback([]);
        }
      );
    }
  );
}

export async function assignVolunteerToRequest(requestId, volunteerId, explanation = '') {
  const ref = doc(db, REQ_COL, requestId);
  const updates = {
    assignedVolunteers: arrayUnion(volunteerId),
    status: 'assigned',
  };
  if (explanation) {
    updates[`allocationExplanations.${volunteerId}`] = explanation;
  }
  await updateDoc(ref, updates);
}

export async function completeTask(requestId) {
  await updateDoc(doc(db, REQ_COL, requestId), { status: 'completed' });
}

export async function deleteRequest(requestId) {
  await deleteDoc(doc(db, REQ_COL, requestId));
}
