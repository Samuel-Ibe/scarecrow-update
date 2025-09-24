
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import type { User } from '@/lib/types';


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
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
            // If the user object is already set (e.g., from signup), don't overwrite it
            // unless it's a different user. This helps prevent race conditions.
            if (user && user.uid === firebaseUser.uid) {
                setLoading(false);
                return;
            }

            // In a real app, you'd fetch the full user profile from a database here.
            // For this mock, we'll assign a role based on the email.
            const isAdmin = firebaseUser.email === 'admin@sentinel.com';
            const mockUser: User = {
                uid: firebaseUser.uid,
                name: firebaseUser.displayName,
                email: firebaseUser.email,
                role: isAdmin ? 'admin' : 'viewer',
                phone: '+1 (555) 123-4567',
                farmInfo: {
                    name: 'Green Valley Farms',
                    size: '120 Hectares',
                    latitude: '36.7783',
                    longitude: '-119.4179'
                }
            };
            setUser(mockUser);
        } else {
            setUser(null);
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const login = async (email: string, password: string): Promise<void> => {
    await signInWithEmailAndPassword(auth, email, password);
    // onAuthStateChanged will handle setting the user state
  };

  const signup = async (name: string, email: string, password: string): Promise<void> => {
    setLoading(true);
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (userCredential.user) {
      await updateProfile(userCredential.user, { displayName: name });
      
      // Immediately create and set the user object to prevent race conditions
      const newUser: User = {
        uid: userCredential.user.uid,
        name: name,
        email: email,
        role: 'viewer', // Default role for new signups
        phone: '', // Default empty phone
        farmInfo: { // Default farm info
            name: `${name}'s Farm`,
            size: '0 Hectares',
            latitude: '0',
            longitude: '0'
        }
      };
      setUser(newUser);
    }
     setLoading(false);
  };

  const updateUser = async (data: Partial<User>) => {
    if (!user) throw new Error("No user is logged in.");
    
    // This is a mock update. In a real app, this would write to a database.
    console.log("Updating user with:", data);
    const updatedUser = { ...user, ...data };
    
    // If farmInfo is part of the update, merge it.
    if (data.farmInfo) {
        updatedUser.farmInfo = { ...user.farmInfo, ...data.farmInfo };
    }

    setUser(updatedUser);
    await new Promise(resolve => setTimeout(resolve, 500)); // Simulate async operation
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

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
