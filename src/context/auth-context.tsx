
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
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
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
            const db = await getDB();
            const userDocRef = doc(db, "users", firebaseUser.uid);
            const userDoc = await getDoc(userDocRef);

            if (userDoc.exists()) {
                const userData = userDoc.data() as Omit<User, 'uid' | 'farmInfo' | 'farmId'>;

                let farmInfo: FarmInfo | null = null;
                const farmsRef = collection(db, "farms");
                const q = query(farmsRef, where("uid", "==", firebaseUser.uid));
                const querySnapshot = await getDocs(q);

                if (!querySnapshot.empty) {
                    const farmDoc = querySnapshot.docs[0];
                    farmInfo = { id: farmDoc.id, ...farmDoc.data() } as FarmInfo;
                }
                
                // Fallback to a default farm info object if none is found
                if (!farmInfo) {
                    farmInfo = {
                        id: 'default-farm',
                        name: 'My Farm',
                        size: '0 Hectares',
                        location: { latitude: '0', longitude: '0' },
                        ownerUid: firebaseUser.uid,
                    };
                }
                
                setUser({
                    uid: firebaseUser.uid,
                    farmId: farmInfo?.id,
                    ...userData,
                    farmInfo: farmInfo,
                } as User);

            } else {
                 // Fallback for brand new user during signup flow
                 const mockUser: User = {
                    uid: firebaseUser.uid,
                    name: firebaseUser.displayName,
                    email: firebaseUser.email,
                    role: 'viewer',
                    farmId: '',
                    farmInfo: {
                        id: 'default-farm',
                        name: 'My Farm',
                        size: '0 Hectares',
                        location: { latitude: '0', longitude: '0' },
                        ownerUid: firebaseUser.uid,
                    }
                };
                setUser(mockUser);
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

      // Create a new farm for the user
      const farmRef = doc(collection(db, "farms")); // Auto-generate ID
      const newFarm = {
        name: `${name}'s Farm`,
        uid: firebaseUser.uid, // Link farm to user
        size: '1 Hectare',
        location: { latitude: '0.0', longitude: '0.0' },
      };
      await setDoc(farmRef, newFarm);

      // Create the user document
      const userRef = doc(db, "users", firebaseUser.uid);
      const newUser = {
        name: name,
        email: email,
        role: 'viewer', // All new signups are viewers by default
      };
      await setDoc(userRef, newUser);

      // Trigger a state update by setting a temporary user object
      // onAuthStateChanged will then run and load the real data
       setUser({
            uid: firebaseUser.uid,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            farmId: farmRef.id,
            farmInfo: { id: farmRef.id, ownerUid: firebaseUser.uid, ...newFarm } as FarmInfo,
       });

    }
  };

  const updateUser = async (data: Partial<User & { farmInfo: Partial<FarmInfo> }>) => {
    if (!user) throw new Error("No user is logged in.");
    
    const db = await getDB();
    const userUpdates: Partial<User> = {};
    if (data.name) userUpdates.name = data.name;
    if (data.phone) userUpdates.phone = data.phone;

    // Update user document if there are changes
    if (Object.keys(userUpdates).length > 0) {
        const userRef = doc(db, "users", user.uid);
        await updateDoc(userRef, userUpdates);
    }

    // Update farm document if there are changes
    if (data.farmInfo && user.farmInfo.id) {
        const farmRef = doc(db, "farms", user.farmInfo.id);
        const farmUpdates: Partial<FarmInfo> = {};
        const locUpdates: Partial<FarmInfo['location']> = {};

        if (data.farmInfo.name) farmUpdates.name = data.farmInfo.name;
        if (data.farmInfo.size) farmUpdates.size = data.farmInfo.size;
        
        if (data.farmInfo.location?.latitude) locUpdates.latitude = data.farmInfo.location.latitude;
        if (data.farmInfo.location?.longitude) locUpdates.longitude = data.farmInfo.location.longitude;

        if (Object.keys(locUpdates).length > 0) {
            farmUpdates.location = { ...user.farmInfo.location, ...locUpdates };
        }
        
        if (Object.keys(farmUpdates).length > 0) {
            await updateDoc(farmRef, farmUpdates);
        }
    }

    // Update local state optimistically
    const updatedUser = { ...user, ...userUpdates };
    if (data.farmInfo) {
        updatedUser.farmInfo = { ...updatedUser.farmInfo, ...data.farmInfo };
        if (data.farmInfo.location) {
             updatedUser.farmInfo.location = { ...updatedUser.farmInfo.location, ...data.farmInfo.location };
        }
    }
    setUser(updatedUser as User);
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
