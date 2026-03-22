import { collection, addDoc, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from './firebase';

const ACT_COL = 'activity_logs';

export async function logActivity(data) {
  try {
    await addDoc(collection(db, ACT_COL), {
      type: data.type || 'info',
      message: data.message || '',
      userId: data.userId || null,
      requestId: data.requestId || null,
      createdAt: new Date().toISOString(),
      isSimulated: data.isSimulated || false,
    });
  } catch (err) {
    console.error('Failed to log activity:', err);
  }
}

export function subscribeToActivities(callback, maxItems = 20) {
  const q = query(collection(db, ACT_COL), orderBy('createdAt', 'desc'), limit(maxItems));
  return onSnapshot(q,
    (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      callback(data);
    },
    (err) => {
      console.warn('Activity ordered query failed, using fallback:', err.message);
      // Fallback: no ordering
      return onSnapshot(collection(db, ACT_COL),
        (snap) => {
          const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
          data.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          callback(data.slice(0, maxItems));
        },
        (err2) => {
          console.error('Activity subscription failed entirely:', err2);
          callback([]);
        }
      );
    }
  );
}
