'use client';

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import UsersTable from "@/components/admin/users-table";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

export default function AdminUsersPage() {
  const router = useRouter();

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="User Management"
        description="Add, edit, and manage all users in the system."
      >
        <Button onClick={() => console.log('Add user clicked. In a real app, this would open a dialog.')}>Add User</Button>
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <UsersTable />
      </Suspense>
    </div>
  );
}
