
'use client';

import { Suspense, useEffect, useState } from "react";
import { useParams } from 'next/navigation';
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { PageHeader } from "@/components/page-header";
import EditUserFarmForm from "@/components/admin/edit-user-farm-form";
import { Skeleton } from "@/components/ui/skeleton";
import type { User } from "@/lib/types";

export default function EditUserPage() {
  const params = useParams();
  const userId = params.userId as string;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;

    const fetchUser = async () => {
      try {
        setLoading(true);
        const userRef = doc(db, 'users', userId);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          setUser({ uid: userSnap.id, ...userSnap.data() } as User);
        } else {
          setError("User not found.");
        }
      } catch (e) {
        console.error("Error fetching user:", e);
        setError("Failed to load user data.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [userId]);


  if (loading) {
     return (
      <div className="flex flex-col gap-8">
        <PageHeader title="Edit User" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Skeleton className="h-80" />
            <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader title="Edit User" description={error || "User could not be loaded."} />
        <p>The requested user could not be found. Please return to the user list.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Edit ${user.name}`}
        description="Modify the details for this user and their assigned farm."
      />
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Suspense fallback={<Skeleton className="h-64" />}>
           <EditUserFarmForm user={user} />
        </Suspense>
      </div>
    </div>
  );
}
