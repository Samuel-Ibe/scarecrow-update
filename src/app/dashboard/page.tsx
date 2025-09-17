
'use client';

import { PageHeader } from "@/components/page-header";
import HealthCards from "@/components/dashboard/health-cards";
import RecentAlerts from "@/components/dashboard/recent-alerts";
import { Suspense } from "react";
import Image from 'next/image';
import { Skeleton } from "@/components/ui/skeleton";
import DailyBriefing from "@/components/dashboard/daily-briefing";
import DailyImage from "@/components/dashboard/daily-image";

export default function DashboardPage() {
  return (
    <div className="relative flex flex-col min-h-full -m-4 sm:-m-6 lg:-m-8">
       <Image
          src="https://storage.googleapis.com/project-spark-348216.appspot.com/6c230713-33dc-4cbf-a7ea-a0a64757a3b3"
          alt="Smart farm background"
          fill
          className="object-cover -z-10 brightness-[0.2]"
          data-ai-hint="hydroponics smart-farm"
        />

      <div className="relative z-10 flex flex-col gap-8 p-4 sm:p-6 lg:p-8 text-white">
        <PageHeader
          title="Dashboard"
          description="An overview of your farm's status and bird activity."
        />

        <Suspense fallback={<Skeleton className="h-24 w-full bg-black/20" />}>
          <HealthCards />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Suspense fallback={<Skeleton className="h-[450px] w-full bg-black/20" />}>
              <DailyImage />
            </Suspense>
          </div>
          <div className="lg:col-span-1 space-y-8">
            <Suspense fallback={<Skeleton className="h-[450px] w-full bg-black/20" />}>
              <DailyBriefing />
            </Suspense>
            <Suspense fallback={<Skeleton className="h-[450px] w-full bg-black/20" />}>
              <RecentAlerts />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
