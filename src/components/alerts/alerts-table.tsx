
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { DateRange } from 'react-day-picker';
import { format, startOfDay, endOfDay } from 'date-fns';
import { useAuth } from '@/context/auth-context';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, orderBy, Timestamp } from 'firebase/firestore';
import type { Alert, Node } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import imageData from '@/lib/placeholder-images.json';

function formatFirestoreTimestamp(timestamp: any): Date {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    return new Date(timestamp);
}

export default function AlertsTable() {
  const { user } = useAuth();
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [nodeFilter, setNodeFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRange | undefined>();

  // Fetch nodes for the filter dropdown
  useEffect(() => {
    if (!user?.farmId) return;

    const nodesRef = collection(db, `farms/${user.farmId}/nodes`);
    const unsubscribe = onSnapshot(nodesRef, (snapshot) => {
        const nodesData: Node[] = [];
        snapshot.forEach(doc => nodesData.push({ id: doc.id, ...doc.data() } as Node));
        setNodes(nodesData);
    });

    return () => unsubscribe();
  }, [user?.farmId]);

  // Fetch alerts based on filters
  useEffect(() => {
    if (!user?.farmId) {
        setLoading(false);
        setError("User is not associated with a farm.");
        return;
    }
    
    setLoading(true);
    
    let alertsRef: any = collection(db, `farms/${user.farmId}/alerts`);
    let q = query(alertsRef, orderBy('timestamp', 'desc'));

    if (nodeFilter !== 'all') {
        q = query(q, where('nodeId', '==', nodeFilter));
    }
    if (severityFilter !== 'all') {
        q = query(q, where('severity', '==', severityFilter));
    }
    if (dateFilter?.from) {
        const start = startOfDay(dateFilter.from);
        const end = dateFilter.to ? endOfDay(dateFilter.to) : endOfDay(dateFilter.from);
        q = query(q, where('timestamp', '>=', start), where('timestamp', '<=', end));
    }

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const alertsData: Alert[] = [];
      querySnapshot.forEach((doc) => {
        alertsData.push({ id: doc.id, ...doc.data() } as Alert);
      });
      setAlerts(alertsData);
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching alerts: ", err);
      setError(`Failed to load alerts: ${err.message}. Check Firestore security rules.`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.farmId, nodeFilter, severityFilter, dateFilter]);

  const getSeverityBadge = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      case 'medium':
        return <Badge variant="outline" className="bg-yellow-400/20 text-yellow-600 border-yellow-400/50">Medium</Badge>;
      case 'high':
        return <Badge variant="destructive">High</Badge>;
    }
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          {/* Node Filter */}
          <Select value={nodeFilter} onValueChange={setNodeFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Node..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Nodes</SelectItem>
              {nodes.map(node => (
                <SelectItem key={node.id} value={node.id}>{node.id}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Severity Filter */}
          <Select value={severityFilter} onValueChange={setSeverityFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Severity..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severities</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>

          {/* Date Filter */}
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal md:w-auto",
                  !dateFilter && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {dateFilter?.from ? (
                  dateFilter.to ? (
                    <>
                      {format(dateFilter.from, "LLL dd, y")} -{" "}
                      {format(dateFilter.to, "LLL dd, y")}
                    </>
                  ) : (
                    format(dateFilter.from, "LLL dd, y")
                  )
                ) : (
                  <span>Pick a date range</span>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                initialFocus
                mode="range"
                defaultMonth={dateFilter?.from}
                selected={dateFilter}
                onSelect={setDateFilter}
                numberOfMonths={2}
              />
            </PopoverContent>
          </Popover>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Node ID</TableHead>
              <TableHead>Timestamp</TableHead>
              <TableHead>Severity</TableHead>
              <TableHead>Photo</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
                <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                    </TableCell>
                </TableRow>
            ) : error ? (
                 <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center text-destructive">
                        {error}
                    </TableCell>
                </TableRow>
            ) : alerts.length > 0 ? (
              alerts.map((alert: Alert) => (
                <TableRow key={alert.id}>
                  <TableCell className="font-medium">{alert.nodeId}</TableCell>
                  <TableCell>{format(formatFirestoreTimestamp(alert.timestamp), 'PPpp')}</TableCell>
                  <TableCell>{getSeverityBadge(alert.severity)}</TableCell>
                  <TableCell>
                    {alert.photoUrl ? (
                       <Popover>
                         <PopoverTrigger asChild>
                            <Button variant="outline" size="sm">View</Button>
                         </PopoverTrigger>
                         <PopoverContent className="w-80">
                            <Image src={alert.photoUrl.trim()} width={600} height={400} alt={`Alert photo from ${alert.nodeId}`} className="rounded-md" />
                         </PopoverContent>
                       </Popover>
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No alerts found for the selected filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
