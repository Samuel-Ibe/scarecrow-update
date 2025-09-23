'use client';
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, getDB } from '@/lib/firebase';
import type { User, FarmInfo } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (data: Partial<User>) => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const db = await getDB();
          const userRef = doc(db, 'users', firebaseUser.uid);
          const userSnap = await getDoc(userRef);

          if (userSnap.exists()) {
            setUser(userSnap.data() as User);
          } else {
            // This case might happen if the DB entry failed during signup
            // or for an existing Firebase Auth user without a DB record.
            const newUser: User = {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName || '',
              email: firebaseUser.email || '',
              phone: '',
              role: 'user', // Default role
            };
            await setDoc(userRef, newUser);
            setUser(newUser);
          }
        } catch (error) {
          console.error('❌ Error fetching user data:', error);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(auth, email, password);
    // onAuthStateChanged will handle setting the user state
  };

  const signup = async (name: string, email: string, password: string): Promise<void> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;
    if (firebaseUser) {
      await updateProfile(firebaseUser, { displayName: name });
      
      const db = await getDB();

      // Create user document
      const newUser: User = {
        uid: firebaseUser.uid,
        name,
        email,
        phone: '',
        role: 'user', // Default role
      };
      const userRef = doc(db, 'users', newUser.uid);
      await setDoc(userRef, newUser);
      
      // Create a corresponding farm document
      const farmId = `${firebaseUser.uid}-farm`;
      const newFarm: FarmInfo = {
        id: farmId,
        ownerUid: firebaseUser.uid,
        name: `${name}'s Farm`,
        size: 'Not set',
        location: { latitude: '0', longitude: '0' },
      };
      const farmRef = doc(db, "farms", farmId);
      await setDoc(farmRef, newFarm);
      
      // Set user in local state
      setUser(newUser);
    }
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) throw new Error('No user is logged in.');

    const updatedUser: User = {
      ...user,
      ...data,
    };

    try {
      const db = await getDB();
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, data);
      setUser(updatedUser);
    } catch (error) {
      console.error('❌ Error updating user in Firestore:', error);
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const value = {
    user,
    login,
    signup,
    logout,
    updateUser,
    loading,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
