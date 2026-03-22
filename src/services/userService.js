import { doc, setDoc, getDoc, collection, getDocs, query, where, updateDoc, increment } from 'firebase/firestore';
import { db } from './firebase';

export async function createUserProfile(uid, data) {
  try {
    await setDoc(doc(db, 'users', uid), {
      email: data.email || '',
      role: data.role || 'volunteer',
      location: data.location || { lat: 28.6139, lng: 77.2090 },
      skills: Array.isArray(data.skills) ? data.skills : [],
      availability: data.availability !== undefined ? data.availability : true,
      tasksCompleted: data.tasksCompleted || 0,
      createdAt: data.createdAt || new Date().toISOString(),
      isSimulated: data.isSimulated || false,
    });
  } catch (err) {
    console.error('Failed to create user profile:', err);
    throw err;
  }
}

export async function getUserProfile(uid) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    console.error('Failed to get user profile:', err);
    return null;
  }
}

export async function getAvailableVolunteers() {
  try {
    // compound query first
    const q = query(collection(db, 'users'), where('role', '==', 'volunteer'), where('availability', '==', true));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.warn('Compound volunteer query failed, using simple query:', err.message);
    try {
      // Fallback: just get all volunteers and filter client-side
      const q = query(collection(db, 'users'), where('role', '==', 'volunteer'));
      const snap = await getDocs(q);
      return snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(v => v.availability !== false);
    } catch (err2) {
      console.error('Volunteer query failed entirely:', err2);
      return [];
    }
  }
}

export async function getAllVolunteers() {
  try {
    const q = query(collection(db, 'users'), where('role', '==', 'volunteer'));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    console.error('Failed to get volunteers:', err);
    return [];
  }
}

export async function incrementTasksCompleted(uid) {
  try {
    await updateDoc(doc(db, 'users', uid), { tasksCompleted: increment(1) });
  } catch (err) {
    console.error('Failed to increment tasks:', err);
  }
}
