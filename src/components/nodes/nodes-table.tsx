
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { collection, onSnapshot, query, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import type { Node } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { Wifi, Volume2, Trash2, Power, Battery, Thermometer, MapPin, Loader2 } from "lucide-react";
import { Badge } from '@/components/ui/badge';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/auth-context';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';

export default function NodesTable() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const { toast } = useToast();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [nodeToRemove, setNodeToRemove] = useState<Node | null>(null);

  useEffect(() => {
    // In a real multi-farm app, 'farm-sentinel-prototype' would be dynamic.
    const farmId = 'farm-sentinel-prototype'; 
    const q = query(collection(db, `farms/${farmId}/nodes`));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const nodesData: Node[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        // Firestore timestamps need to be converted to JS Dates.
        const lastPingTimestamp = data.lastPing instanceof Timestamp ? data.lastPing.toDate().toISOString() : new Date().toISOString();
        
        // Correcting the typo "longtitude" to "longitude" from the database
        const locationData = {
          latitude: data.location.latitude,
          longitude: data.location.longtitude || data.location.longitude,
        };

        nodesData.push({ 
          id: doc.id,
          ...data,
          location: locationData,
          lastPing: lastPingTimestamp,
        } as Node);
      });
      setNodes(nodesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching nodes: ", error);
      toast({ variant: 'destructive', title: "Error fetching nodes", description: "Could not load node data."});
      setLoading(false);
    });

    return () => unsubscribe();
  }, [toast]);
  
  const handlePing = (nodeId: string) => {
    toast({
      title: `Pinging ${nodeId}...`,
      description: "Sending a status request to the node.",
    });
    // In a real app, you would call a function to communicate with the node.
    setTimeout(() => {
      toast({
        title: "Ping Successful!",
        description: `${nodeId} is active and responsive.`,
      });
      setNodes(nodes.map(n => n.id === nodeId ? { ...n, status: 'active', lastPing: new Date().toISOString() } : n));
    }, 2000);
  };
  
  const handleActivateSpeaker = (nodeId: string) => {
    toast({
      title: `Activating Speaker on ${nodeId}`,
      description: "A command has been sent to the node's speaker.",
    });
  };

  const handleRemoveNode = (nodeId: string) => {
    // In a real app, this would delete from the database.
    setNodes(nodes.filter(n => n.id !== nodeId));
    setNodeToRemove(null);
    toast({ title: "Node Removed", description: `Node ${nodeId} has been removed.`, variant: 'destructive' });
  };
  
  const getHealthBadge = (health: Node['health']) => {
    switch (health) {
      case 'ok':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/40 capitalize">OK</Badge>;
      case 'warning':
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/40 capitalize">Warning</Badge>;
      case 'error':
        return <Badge variant="destructive" className="capitalize">Error</Badge>;
      default:
        return <Badge variant="secondary" className="capitalize">{health || 'Unknown'}</Badge>;
    }
  };

  const getStatusBadge = (status: Node['status']) => {
    if (status === 'active') {
        return (
            <Badge className={cn("capitalize", "bg-green-500/20 text-green-400 border-green-500/40")}>
                {status}
            </Badge>
        );
    } else {
        return <Badge variant="destructive" className="capitalize">{status}</Badge>;
    }
  };

  if (loading) {
    return <Skeleton className="h-64" />;
  }
  
  if (nodes.length === 0) {
    return (
      <Card className="flex items-center justify-center h-48">
          <p className="text-muted-foreground">No nodes have been configured for this farm.</p>
      </Card>
    )
  }

  return (
    <div className="flex flex-col gap-8">
      {nodes.map(node => (
        <Card key={node.id}>
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle className="text-2xl">Node <span className="font-mono">{node.id}</span></CardTitle>
              <CardDescription>
                  Live status and details for this node.
              </CardDescription>
            </div>
            {isAdmin && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    Actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Node Actions</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => handlePing(node.id)}>
                    <Wifi className="mr-2" />
                    Ping Node
                  </DropdownMenuItem>
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger disabled={node.status === 'inactive'}>
                      <Volume2 className="mr-2" />
                      Intervene
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent>
                      <DropdownMenuItem onClick={() => handleActivateSpeaker(node.id)}>
                        Activate Speaker
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-destructive focus:bg-destructive/90 focus:text-destructive-foreground"
                    onClick={() => setNodeToRemove(node)}
                  >
                    <Trash2 className="mr-2" />
                    Remove Node
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-4">
                  <Power className="h-8 w-8 text-muted-foreground" />
                  <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      {getStatusBadge(node.status)}
                  </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-4">
                  <Battery className="h-8 w-8 text-muted-foreground" />
                  <div>
                      <p className="text-sm text-muted-foreground">Battery</p>
                      <p className="font-semibold">{node.battery}%</p>
                  </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-4">
                  <Thermometer className="h-8 w-8 text-muted-foreground" />
                  <div>
                      <p className="text-sm text-muted-foreground">Health</p>
                      {node.status === 'inactive' ? <Badge variant="secondary">N/A</Badge> : getHealthBadge(node.health)}
                  </div>
              </div>
              <div className="flex items-center gap-4 rounded-lg bg-muted/50 p-4">
                  <MapPin className="h-8 w-8 text-muted-foreground" />
                  <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      {node.location?.latitude && node.location?.longitude ? (
                        <Button asChild variant="link" className="p-0 h-auto font-semibold">
                          <Link href={`https://www.google.com/maps/search/?api=1&query=${node.location.latitude},${node.location.longitude}`} target="_blank" rel="noopener noreferrer">
                            View on Map
                          </Link>
                        </Button>
                      ) : (
                        <p className="font-semibold">Not Set</p>
                      )}
                  </div>
              </div>
              <div className="col-span-1 md:col-span-2 flex items-center gap-4 rounded-lg bg-muted/50 p-4">
                  <Wifi className="h-8 w-8 text-muted-foreground" />
                  <div>
                      <p className="text-sm text-muted-foreground">Last Activity</p>
                      <p className="font-semibold">{node.lastPing ? formatDistanceToNow(new Date(node.lastPing), { addSuffix: true }) : 'Never'}</p>
                  </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      <AlertDialog open={!!nodeToRemove} onOpenChange={() => setNodeToRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently remove node{' '}
              <span className="font-bold">{nodeToRemove?.id}</span> and all its data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => handleRemoveNode(nodeToRemove!.id)}>
              Remove
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
