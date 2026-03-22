import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';

const AuthContext = createContext();

// Direct Firestore calls here to avoid circular dependency issues
async function fetchProfile(uid) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) return { id: snap.id, ...snap.data() };
    return null;
  } catch (err) {
    console.error('Firestore read failed:', err);
    return null;
  }
}

async function writeProfile(uid, data) {
  try {
    await setDoc(doc(db, 'users', uid), data);
    return true;
  } catch (err) {
    console.error('Firestore write failed:', err);
    return false;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    // Safety timeout — never stay stuck loading for more than 8 seconds
    const timeout = setTimeout(() => {
      if (mounted && loading) {
        console.warn('Auth loading timed out — forcing load complete');
        setLoading(false);
      }
    }, 8000);

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!mounted) return;

      if (firebaseUser) {
        setUser(firebaseUser);
        const profile = await fetchProfile(firebaseUser.uid);
        if (mounted) {
          setUserProfile(profile);
          setLoading(false);
        }
      } else {
        setUser(null);
        setUserProfile(null);
        if (mounted) setLoading(false);
      }
    }, (err) => {
      console.error('Auth state error:', err);
      if (mounted) {
        setError(err.message);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(timeout);
      unsub();
    };
  }, []);

  const login = useCallback(async (email, password) => {
    setError(null);
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const profile = await fetchProfile(cred.user.uid);
    setUserProfile(profile);
    return profile;
  }, []);

  const signup = useCallback(async (email, password, role, extraData = {}) => {
    setError(null);
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const profile = {
      email,
      role: role || 'volunteer',
      location: extraData.location || { lat: 28.6139, lng: 77.2090 },
      skills: Array.isArray(extraData.skills) ? extraData.skills : [],
      availability: true,
      tasksCompleted: 0,
      createdAt: new Date().toISOString(),
    };
    await writeProfile(cred.user.uid, profile);
    setUser(cred.user);
    setUserProfile({ id: cred.user.uid, ...profile });
    return profile;
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setUserProfile(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, userProfile, loading, error, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
