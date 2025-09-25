'use client';

import { PageHeader } from "@/components/page-header";
import AlertsTable from "@/components/alerts/alerts-table";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function AlertsPage() {

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Alerts History"
        description="Browse and filter through all detection alerts from your nodes."
      />
      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <AlertsTable />
      </Suspense>
    </div>
  );
}
