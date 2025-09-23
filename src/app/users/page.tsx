
import { PageHeader } from "@/components/page-header";
import UsersTable from "@/components/users/users-table";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { redirect } from 'next/navigation';
import { auth } from '@/lib/firebase';

export default function UsersPage() {
  // This is a placeholder for server-side auth check
  // In a real app, you'd use a more robust solution like NextAuth.js or server-side cookies
  const user = auth.currentUser;
  const isAdmin = user?.email === 'admin@sentinel.com';

  if (!isAdmin) {
    // This is a simple redirect, but won't work perfectly on first load
    // without a proper auth state management on the server.
    // For this prototype, the client-side redirect in app-layout is the primary guard.
    // redirect('/dashboard');
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="User Management"
        description="View and manage all user accounts in the system."
      />
      <Suspense fallback={<Skeleton className="h-96" />}>
        <UsersTable />
      </Suspense>
    </div>
  );
}
