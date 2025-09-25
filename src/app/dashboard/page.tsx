
'use client';

import { PageHeader } from "@/components/page-header";
import HealthCards from "@/components/dashboard/health-cards";
import RecentAlerts from "@/components/dashboard/recent-alerts";
import { Suspense } from "react";
import Image from 'next/image';
import { Skeleton } from "@/components/ui/skeleton";
import DailyBriefing from "@/components/dashboard/daily-briefing";
import { useAuth } from "@/context/auth-context";
import imageData from '@/lib/placeholder-images.json';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import BirdDetectionFrequencyChart from "@/components/activity/bird-detection-frequency-chart";
import NodeActivationChart from "@/components/activity/node-activation-chart";
import DeterrentResponseChart from "@/components/activity/deterrent-response-chart";
import FalseAlertRateChart from "@/components/activity/false-alert-rate-chart";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { user } = useAuth();
  const router = useRouter();

  if (user?.role === 'admin') {
    // Admins should be redirected, but this is a fallback.
    return (
       <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }
  
  return (
    <div className="relative flex flex-col min-h-full -m-4 sm:-m-6 lg:-m-8">
       <Image
          src={imageData.agritech}
          alt="Smart farm background"
          fill
          className="object-cover -z-10 brightness-[0.2]"
          data-ai-hint="agritech background"
        />

      <div className="relative z-10 flex flex-col gap-8 p-4 sm:p-6 lg:p-8 text-white">
        <PageHeader
          title="Dashboard"
          description="An overview of your farm's status and bird activity."
          isDashboard={true}
        />

        <Suspense fallback={<Skeleton className="h-24 w-full bg-black/20" />}>
          <HealthCards />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <>
              <div className="lg:col-span-1">
                <Suspense fallback={<Skeleton className="h-[450px] w-full bg-black/20" />}>
                  <DailyBriefing />
                </Suspense>
              </div>
              <div className="lg:col-span-1">
                <Suspense fallback={<Skeleton className="h-[450px] w-full bg-black/20" />}>
                  <RecentAlerts />
                </Suspense>
              </div>
            </>
        </div>
      </div>
    </div>
  );
}
