'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from "@/context/auth-context";
import type { Node } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { HardDrive, CheckCircle, XCircle, BatteryWarning, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function HealthCards() {
  const { user } = useAuth();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.farmId) {
        setLoading(false);
        setError("User is not associated with a farm.");
        return;
    }

    setLoading(true);
    const nodesRef = collection(db, `farms/${user.farmId}/nodes`);
    const q = query(nodesRef);

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const nodesData: Node[] = [];
      querySnapshot.forEach((doc) => {
        nodesData.push({ id: doc.id, ...doc.data() } as Node);
      });
      setNodes(nodesData);
      setLoading(false);
      setError(null);
    }, (err) => {
        console.error("Error fetching nodes: ", err);
        setError("Failed to load node data. Check security rules and network connection.");
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.farmId]);

  if (loading) {
     return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i} className="flex h-24 items-center justify-center bg-card/80">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </Card>
            ))}
        </div>
    )
  }
  
  if (error) {
    return (
        <div className="md:col-span-2 lg:col-span-4">
            <Card className="bg-destructive/20 border-destructive">
                <CardHeader>
                    <CardTitle className="text-destructive">Error Loading Node Data</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-destructive-foreground">{error}</p>
                </CardContent>
            </Card>
        </div>
    )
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
          <Card className={cn("transition-all hover:shadow-lg hover:-translate-y-1 h-full border-l-4 bg-card/80", stat.borderColor)}>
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
