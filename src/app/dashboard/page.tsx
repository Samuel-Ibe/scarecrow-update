
'use client';

import { PageHeader } from "@/components/page-header";
import HealthCards from "@/components/dashboard/health-cards";
import RecentAlerts from "@/components/dashboard/recent-alerts";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import DailyBriefing from "@/components/dashboard/daily-briefing";
import DailyImage from "@/components/dashboard/daily-image";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Dashboard"
        description="An overview of your farm's status and bird activity."
      />

      <Suspense fallback={<Skeleton className="h-24 w-full" />}>
        <HealthCards />
      </Suspense>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
           <Suspense fallback={<Skeleton className="h-[450px] w-full" />}>
            <DailyImage />
          </Suspense>
        </div>
        <div className="lg:col-span-1 space-y-8">
          <Suspense fallback={<Skeleton className="h-[450px] w-full" />}>
            <DailyBriefing />
          </Suspense>
          <Suspense fallback={<Skeleton className="h-[450px] w-full" />}>
            <RecentAlerts />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
