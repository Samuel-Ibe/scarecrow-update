
'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { mockNodes } from "@/lib/mock-data";
import type { Node } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HardDrive, CheckCircle, XCircle, BatteryWarning } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "../ui/skeleton";

export default function HealthCards() {
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] =useState(true);

  useEffect(() => {
    // Simulate fetching data
    setNodes(mockNodes);
    setLoading(false);
  }, []);
  
  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  const totalNodes = nodes.length;
  const activeNodes = nodes.filter(n => n.status === 'active').length;
  const offlineNodes = totalNodes - activeNodes;
  const lowBatteryNodes = nodes.filter(n => n.battery < 20).length;

  const stats = [
    { title: "Total Nodes", value: totalNodes, icon: HardDrive, color: "text-primary", borderColor: "border-l-primary", href: "/nodes" },
    { title: "Active Nodes", value: activeNodes, icon: CheckCircle, color: "text-green-500", borderColor: "border-l-green-500", href: "/nodes" },
    { title: "Offline Nodes", value: offlineNodes, icon: XCircle, color: "text-destructive", borderColor: "border-l-destructive", href: "/nodes" },
    { title: "Low Battery", value: lowBatteryNodes, icon: BatteryWarning, color: "text-yellow-500", borderColor: "border-l-yellow-500", href: "/nodes" },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Link href={stat.href} key={stat.title} className="block">
          <Card className={cn("transition-all hover:shadow-lg hover:-translate-y-1 h-full border-l-4", stat.borderColor)}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className={cn("h-4 w-4 text-muted-foreground", stat.color)} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}

    