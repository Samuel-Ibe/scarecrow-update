
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { DateRange } from 'react-day-picker';
import { format, startOfDay, endOfDay } from 'date-fns';
import { useAuth } from '@/context/auth-context';
import { db } from '@/lib/firebase';
import { collection, onSnapshot, query, where, orderBy, Timestamp } from 'firebase/firestore';
import type { Log, Node } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';

function formatFirestoreTimestamp(timestamp: any): Date {
    if (timestamp instanceof Timestamp) {
        return timestamp.toDate();
    }
    return new Date(timestamp);
}

export default function LogsTable() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<Log[]>([]);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [nodeFilter, setNodeFilter] = useState<string>('all');
  const [eventTypeFilter, setEventTypeFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<DateRange | undefined>();

  const eventTypes = useMemo(() => ['alert', 'connection', 'disconnection', 'system'], []);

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

  // Fetch logs based on filters
  useEffect(() => {
    if (!user?.farmId) {
        setLoading(false);
        setError("User is not associated with a farm.");
        return;
    }
    
    setLoading(true);
    
    let logsRef: any = collection(db, `farms/${user.farmId}/logs`);
    let q = query(logsRef, orderBy('timestamp', 'desc'));

    if (nodeFilter !== 'all') {
        q = query(q, where('nodeId', '==', nodeFilter));
    }
    if (eventTypeFilter !== 'all') {
        q = query(q, where('eventType', '==', eventTypeFilter));
    }
    if (dateFilter?.from) {
        const start = startOfDay(dateFilter.from);
        const end = dateFilter.to ? endOfDay(dateFilter.to) : endOfDay(dateFilter.from);
        q = query(q, where('timestamp', '>=', start), where('timestamp', '<=', end));
    }

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const logsData: Log[] = [];
      querySnapshot.forEach((doc) => {
        logsData.push({ id: doc.id, ...doc.data() } as Log);
      });
      setLogs(logsData);
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching logs: ", err);
      setError(`Failed to load logs: ${err.message}. Check Firestore security rules.`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.farmId, nodeFilter, eventTypeFilter, dateFilter]);

  const getEventTypeBadge = (eventType: Log['eventType']) => {
    switch (eventType) {
      case 'alert':
        return <Badge variant="destructive">Alert</Badge>;
      case 'connection':
        return <Badge className="bg-green-500/20 text-green-700 border-green-500/30">Connection</Badge>;
      case 'disconnection':
        return <Badge className="bg-yellow-400/20 text-yellow-600 border-yellow-400/50">Disconnection</Badge>;
      case 'system':
        return <Badge variant="secondary">System</Badge>;
      default:
        return <Badge>{eventType}</Badge>;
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
          
          {/* Event Type Filter */}
          <Select value={eventTypeFilter} onValueChange={setEventTypeFilter}>
            <SelectTrigger className="w-full md:w-[180px]">
              <SelectValue placeholder="Filter by Event Type..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Event Types</SelectItem>
              {eventTypes.map(type => (
                <SelectItem key={type} value={type} className="capitalize">{type}</SelectItem>
              ))}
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
              <TableHead>Timestamp</TableHead>
              <TableHead>Node</TableHead>
              <TableHead>Event Type</TableHead>
              <TableHead>Details</TableHead>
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
            ) : logs.length > 0 ? (
              logs.map((log: Log) => (
                <TableRow key={log.id}>
                  <TableCell>{format(formatFirestoreTimestamp(log.timestamp), 'PPpp')}</TableCell>
                  <TableCell className="font-medium">{log.nodeId || 'System'}</TableCell>
                  <TableCell>{getEventTypeBadge(log.eventType)}</TableCell>
                  <TableCell>{log.details}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  No logs found for the selected filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

