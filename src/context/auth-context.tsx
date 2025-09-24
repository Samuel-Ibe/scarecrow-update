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
} from 'firebase/firestore';
import { auth, db } from '@/lib/firebase'; // make sure you export `auth` and `db` from firebase.ts

// -------------------
// Types
// -------------------
interface FarmInfo {
  name: string;
  size: string;
  latitude: string;
  longitude: string;
}

interface UserData {
  uid: string;
  email: string | null;
  name?: string;
  phone?: string;
  role?: string;
  farmInfo?: FarmInfo;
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  // -------------------
  // Load user on auth change
  // -------------------
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          setUser({ uid: firebaseUser.uid, ...snap.data() } as UserData);
        } else {
          // create default user doc
          const newUser: UserData = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            name: firebaseUser.displayName || '',
            phone: '',
            role: 'farmer',
            farmInfo: { name: '', size: '', latitude: '', longitude: '' },
          };
          await setDoc(userRef, newUser);
          setUser(newUser);
        }
      } else {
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

    // create Firestore user doc
    const userRef = doc(db, 'users', cred.user.uid);
    const newUser: UserData = {
      uid: cred.user.uid,
      email,
      name,
      phone: '',
      role: 'farmer',
      farmInfo: { name: '', size: '', latitude: '', longitude: '' },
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
    setUser((prev) => (prev ? { ...prev, ...data } : prev));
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
