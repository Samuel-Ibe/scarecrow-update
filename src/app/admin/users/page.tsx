'use client';

import { PageHeader } from "@/components/page-header";
import UsersTable from "@/components/admin/users-table";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminUsersPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="User Management"
        description="View, edit, and manage all users in the system."
      />

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <UsersTable />
      </Suspense>
    </div>
  );
}
