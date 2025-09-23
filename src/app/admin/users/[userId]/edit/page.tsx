
import { PageHeader } from "@/components/page-header";
import EditUserFarmForm from "@/components/admin/edit-user-farm-form";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { mockUsers } from "@/lib/admin-mock-data";

export default function EditUserFarmPage({ params }: { params: { userId: string } }) {
  // In a real app, you'd fetch the user from a database using the userId.
  // For this mock, we'll find the user in our mock data.
  const user = mockUsers.find(u => u.uid === params.userId);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title={`Edit Farm for ${user?.name || 'User'}`}
        description="Update the farm details and node allocation for this user."
      />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        {user ? (
          <EditUserFarmForm user={user} />
        ) : (
          <div className="text-center text-muted-foreground">User not found.</div>
        )}
      </Suspense>
    </div>
  );
}
