'use client';

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/page-header";
import UsersTable from "@/components/admin/users-table";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { UserPlus, Users as UsersIcon, TreePine } from "lucide-react";
import { useAuth } from "@/context/auth-context";

export default function AdminUsersPage() {
  const router = useRouter();
  const { user } = useAuth(); // We can use this to get total users, etc. if needed in the future

  return (
    <div className="flex flex-col gap-8">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold mb-2">User Management</h1>
            <p className="text-blue-100">Add, edit, and manage all users in the system.</p>
          </div>
          <Button 
            onClick={() => router.push('/admin/users/create')}
            className="bg-white/20 hover:bg-white/30 text-white border-white/20"
          >
            <UserPlus className="h-4 w-4 mr-2" />
            Add User
          </Button>
        </div>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <UsersTable />
      </Suspense>
    </div>
  );
}
