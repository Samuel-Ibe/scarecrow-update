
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

export default function DashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  
  if (isAdmin) {
    return (
       <div className="flex flex-col gap-8">
        <PageHeader
          title="Admin Dashboard"
          description="A complete overview of system performance and health."
        />

        <Suspense fallback={<Skeleton className="h-24 w-full bg-black/20" />}>
          <HealthCards />
        </Suspense>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Bird Detection Frequency</CardTitle>
              <CardDescription>Detections per hour over the last 24 hours.</CardDescription>
            </CardHeader>
            <CardContent>
              <BirdDetectionFrequencyChart />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Node Activation Count</CardTitle>
              <CardDescription>Activations per node in the last 24 hours.</CardDescription>
            </CardHeader>
            <CardContent>
              <NodeActivationChart />
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
                <CardTitle>Deterrent Response Effectiveness</CardTitle>
                <CardDescription>How different deterrents affect bird presence.</CardDescription>
            </CardHeader>
            <CardContent>
                <DeterrentResponseChart />
            </CardContent>
          </Card>
           <Card>
            <CardHeader>
                <CardTitle>False Alert Rate Trend</CardTitle>
                <CardDescription>Percentage of false alerts over the last week.</CardDescription>
            </CardHeader>
            <CardContent>
                <FalseAlertRateChart />
            </CardContent>
          </Card>
        </div>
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
