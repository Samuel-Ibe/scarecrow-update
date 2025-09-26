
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
import { Loader2 } from "lucide-react";
import ActivitySlideshow from "@/components/dashboard/activity-slideshow";

export default function DashboardPage() {
  const { user } = useAuth();
  
  if (user?.role === 'admin') {
    // Admins should be redirected by the layout, but this is a fallback.
    return (
       <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }
  
  return (
    <div className="flex flex-col gap-8">
        <div className="relative h-64 w-full rounded-2xl overflow-hidden">
            <Image
                src={imageData.agritech}
                alt="Smart farm background"
                fill
                className="object-cover"
                data-ai-hint="agritech background"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/20" />
            <div className="absolute bottom-0 left-0 p-8 text-white">
                <h1 className="text-4xl font-bold tracking-tight">Welcome, {user?.name || 'Farmer'}!</h1>
                <p className="mt-2 max-w-2xl text-lg text-neutral-200">
                    Here's what's happening on your farm today.
                </p>
            </div>
        </div>

        <Suspense fallback={<Skeleton className="h-24 w-full" />}>
          <HealthCards />
        </Suspense>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            <div className="xl:col-span-2">
                <Suspense fallback={<Skeleton className="h-[450px] w-full" />}>
                    <ActivitySlideshow />
                </Suspense>
            </div>
            <div className="xl:col-span-1 flex flex-col gap-8">
                <Suspense fallback={<Skeleton className="h-[450px] w-full" />}>
                    <DailyBriefing />
                </Suspense>
            </div>
        </div>

        <div className="grid grid-cols-1">
            <Suspense fallback={<Skeleton className="h-[450px] w-full" />}>
                <RecentAlerts />
            </Suspense>
        </div>
    </div>
  );
}
