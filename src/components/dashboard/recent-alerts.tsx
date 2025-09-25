'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import { collection, onSnapshot, query, orderBy, limit, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from '@/context/auth-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Alert } from '@/lib/types';

function formatFirestoreTimestamp(timestamp: any): Date {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    // Handle ISO string fallback for mock data or other formats
    return new Date(timestamp);
}

export default function RecentAlerts() {
  const { user } = useAuth();
  const [recentAlerts, setRecentAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?.farmId) {
        setLoading(false);
        setError("User is not associated with a farm.");
        return;
    };

    setLoading(true);
    const alertsRef = collection(db, `farms/${user.farmId}/alerts`);
    const q = query(alertsRef, orderBy('timestamp', 'desc'), limit(5));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const alertsData: Alert[] = [];
        querySnapshot.forEach((doc) => {
            alertsData.push({ id: doc.id, ...doc.data() } as Alert);
        });
        setRecentAlerts(alertsData);
        setLoading(false);
        setError(null);
    }, (err) => {
        console.error("Error fetching recent alerts: ", err);
        setError("Failed to load recent alerts. Check security rules and network connection.");
        setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.farmId]);


  const getSeverityBadge = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      case 'medium':
        return <Badge variant="outline" className="bg-yellow-400/20 text-yellow-600 border-yellow-400/50">Medium</Badge>;
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      default:
        return <Badge>{severity}</Badge>;
    }
  };

  return (
    <Card className="flex flex-col h-full bg-card/80">
      <CardHeader>
        <CardTitle>Recent Alerts</CardTitle>
        <CardDescription>A summary of the latest bird detection alerts.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        {loading ? (
            <div className="flex h-48 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
        ) : error ? (
             <div className="flex h-48 items-center justify-center text-destructive-foreground/80 text-center p-4">
                <p>{error}</p>
            </div>
        ) : recentAlerts.length === 0 ? (
            <div className="flex h-48 items-center justify-center text-muted-foreground">
                <p>No recent alerts found.</p>
            </div>
        ) : (
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Node ID</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Severity</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {recentAlerts.map((alert) => (
                <TableRow key={alert.id}>
                    <TableCell className="font-medium">{alert.nodeId}</TableCell>
                    <TableCell>{formatDistanceToNow(formatFirestoreTimestamp(alert.timestamp), { addSuffix: true })}</TableCell>
                    <TableCell>{getSeverityBadge(alert.severity)}</TableCell>
                </TableRow>
                ))}
            </TableBody>
            </Table>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link href="/alerts">
            View All Alerts
            <ArrowRight className="ml-2" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
