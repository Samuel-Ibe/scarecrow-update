'use client';

import { Suspense } from "react";
import { useParams } from 'next/navigation';
import { PageHeader } from "@/components/page-header";
import EditUserFarmForm from "@/components/admin/edit-user-farm-form";
import { mockUsers } from "@/lib/admin-mock-data";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditUserPage() {
  const params = useParams();
  const userId = params.userId as string;

  const user = mockUsers.find(u => u.uid === userId);

  if (!user) {
    return (
      <div className="flex flex-col gap-8">
        <PageHeader title="Edit User" description="User not found." />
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
