
'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  addDoc,
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase'; // make sure you export `auth` and `db` from firebase.ts
import type { User as UserData } from '@/lib/types';

// -------------------
// Types
// -------------------
interface FarmInfo {
  name: string;
  size: string;
  latitude: string;
  longitude: string;
}

interface AuthContextType {
  user: UserData | null;
  loading: boolean;
  signup: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<UserData>) => Promise<void>;
}

// -------------------
// Context
// -------------------
const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function setSessionCookie(idToken: string) {
    await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
    });
}

async function clearSessionCookie() {
    await fetch('/api/auth/session', { method: 'DELETE' });
}


export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  // -------------------
  // Load user on auth change
  // -------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const idToken = await firebaseUser.getIdToken(true);
        await setSessionCookie(idToken);
        const userRef = doc(db, 'users', firebaseUser.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          const userData = snap.data() as Omit<UserData, 'uid'>;
          setUser({ uid: firebaseUser.uid, ...userData });
        } else {
          // This case should ideally not be hit if signup is working correctly
          const newUser: UserData = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || '',
            role: 'farmer', // Default role
          };
          await setDoc(userRef, newUser);
          setUser(newUser);
        }
      } else {
        await clearSessionCookie();
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // -------------------
  // Auth functions
  // -------------------
  const signup = async (name: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    // update Firebase Auth displayName
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: name });
    }

    // create a new farm for the user
    const farmsRef = collection(db, 'farms');
    const farmDoc = await addDoc(farmsRef, {
        name: `${name}'s Farm`,
        ownerUid: cred.user.uid,
    });


    // create Firestore user doc
    const userRef = doc(db, 'users', cred.user.uid);
    const newUser: UserData = {
      uid: cred.user.uid,
      email,
      name,
      role: 'farmer',
      farmId: farmDoc.id,
      farmInfo: { name: `${name}'s Farm`, size: '100 Hectares', latitude: '40.7128', longitude: '-74.0060' },
    };
    await setDoc(userRef, newUser);
    setUser(newUser);
  };

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
    // user state will be updated by onAuthStateChanged
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const updateUser = async (data: Partial<UserData>) => {
    if (!user) return;
    const userRef = doc(db, 'users', user.uid);
    await updateDoc(userRef, data);
    setUser((prev) => (prev ? { ...prev, ...data } : null));
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, signup, login, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// -------------------
// Hook
// -------------------
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
