
'use client';

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuth } from "@/context/auth-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle, CheckCircle, XCircle, BatteryWarning, Thermometer, HardDrive, Cpu, Clock, MapPin, Zap, Activity, Settings, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";


interface Node {
  id: string;
  status: string;
  battery: number;
  health: string;
  lastPing: any;
  location?: { x: number; y: number };
  metrics?: {
    cpuTemperature?: number;
    diskUsage?: number;
    memoryUsage?: number;
    uptime?: number;
  };
}

export default function NodesTable() {
  const { user } = useAuth();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  useEffect(() => {
    if (!user?.farmId) {
      setLoading(false);
      setError("User is not associated with a farm.");
      return;
    }

    console.log("Fetching nodes for farm:", user.farmId);

    setLoading(true);
    const nodesRef = collection(db, `farms/${user.farmId}/nodes`);
    const q = query(nodesRef);

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      console.log(`Found ${querySnapshot.size} nodes for farm: ${user.farmId}`);
      
      const nodesData: Node[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        console.log("Node document:", doc.id, data);
        nodesData.push({ 
          id: doc.id, 
          ...data,
          lastPing: data.lastPing?.toDate?.() || data.lastPing
        } as Node);
      });
      
      setNodes(nodesData);
      setLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching nodes: ", err);
      console.error("Error code:", err.code);
      console.error("Error message:", err.message);
      
      if (err.code === 'permission-denied') {
        setError("Permission denied - check security rules and user farm association");
      } else {
        setError(`Failed to load nodes: ${err.message}`);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user?.farmId]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'offline':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-amber-500" />;
    }
  };

  const getHealthBadge = (health: string) => {
    const variants = {
      ok: "bg-emerald-500/10 text-emerald-700 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-800",
      caution: "bg-amber-500/10 text-amber-700 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-800", 
      warning: "bg-orange-500/10 text-orange-700 border-orange-200 dark:bg-orange-500/20 dark:text-orange-300 dark:border-orange-800",
      critical: "bg-red-500/10 text-red-700 border-red-200 dark:bg-red-500/20 dark:text-red-300 dark:border-red-800"
    };
    
    return (
      <Badge className={cn("border font-medium px-2 py-1", variants[health as keyof typeof variants] || variants.warning)}>
        {health?.toUpperCase() || 'UNKNOWN'}
      </Badge>
    );
  };

  const getBatteryColor = (battery: number) => {
    if (battery >= 60) return "text-emerald-500";
    if (battery >= 30) return "text-amber-500";
    return "text-red-500";
  };

  const getBatteryBackground = (battery: number) => {
    if (battery >= 60) return "bg-emerald-500/10";
    if (battery >= 30) return "bg-amber-500/10";
    return "bg-red-500/10";
  };

  const formatLastPing = (lastPing: any) => {
    if (!lastPing) return "Never";
    
    try {
      const date = lastPing instanceof Date ? lastPing : new Date(lastPing);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
      return `${Math.floor(diffMins / 1440)}d ago`;
    } catch {
      return "Invalid date";
    }
  };

  const openLocationOnMap = (longitude: number, latitude: number, nodeId: string) => {
    // Detect user's device/browser and open appropriate map app
    const isMobile = /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    
    // Create the coordinates string
    const coords = `${latitude},${longitude}`;
    const label = encodeURIComponent(`Farm Sentinel Node: ${nodeId}`);
    
    let mapUrl = '';
    
    if (isMobile) {
      if (isIOS) {
        // iOS: Try Apple Maps first, fallback to Google Maps
        mapUrl = `maps://maps.apple.com/?q=${label}&ll=${coords}&z=16`;
        // Fallback for when Apple Maps is not available
        setTimeout(() => {
          window.open(`https://maps.google.com/maps?q=${coords}&t=h&z=16&marker=${coords}`, '_blank');
        }, 500);
      } else if (isAndroid) {
        // Android: Google Maps app
        mapUrl = `geo:${coords}?q=${coords}(${label})&z=16`;
      }
    }
    
    // Try to open native app first
    if (mapUrl) {
      const link = document.createElement('a');
      link.href = mapUrl;
      link.click();
    }
    
    // Always provide web fallback
    setTimeout(() => {
      const webMapUrl = `https://maps.google.com/maps?q=${coords}&t=h&z=16&marker=${coords}`;
      window.open(webMapUrl, '_blank');
    }, isMobile ? 1000 : 0);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-64 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto" />
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Loading Nodes</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">Fetching real-time data from your farm...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/50">
        <CardHeader>
          <CardTitle className="text-red-700 dark:text-red-300 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Error Loading Nodes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600 dark:text-red-400 mb-4">{error}</p>
          <div className="bg-red-100/50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
            <p className="text-sm text-red-700 dark:text-red-300 font-medium mb-2">Debug Information:</p>
            <div className="text-xs text-red-600 dark:text-red-400 space-y-1">
              <p>• User ID: <code className="bg-red-200/50 dark:bg-red-800/50 px-1 rounded">{user?.uid}</code></p>
              <p>• Farm ID: <code className="bg-red-200/50 dark:bg-red-800/50 px-1 rounded">{user?.farmId}</code></p>
              <p>• Expected path: <code className="bg-red-200/50 dark:bg-red-800/50 px-1 rounded">farms/{user?.farmId}/nodes</code></p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (nodes.length === 0) {
    return (
      <Card className="border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 dark:border-slate-700">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
            <Activity className="h-8 w-8 text-slate-400" />
          </div>
          <CardTitle className="text-xl">No Nodes Detected</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-slate-600 dark:text-slate-400 mb-4">
            No active nodes found for this farm. Make sure your Python script is running.
          </p>
          <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4 border border-slate-200 dark:border-slate-700">
            <p className="text-sm font-medium mb-2">Expected Farm ID:</p>
            <code className="bg-slate-200 dark:bg-slate-700 px-3 py-1 rounded text-sm">{user?.farmId}</code>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Stats and Controls */}
      <div className="bg-card rounded-xl p-6 shadow-lg border">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold mb-2">Node Overview</h2>
            <div className="flex items-center gap-6 text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm">
                  {nodes.filter(n => n.status === 'active').length} Active
                </span>
              </div>
              <div className="flex items-center gap-2">
                <XCircle className="h-4 w-4 text-red-500" />
                <span className="text-sm">
                  {nodes.filter(n => n.status !== 'active').length} Offline
                </span>
              </div>
              <div className="flex items-center gap-2">
                <BatteryWarning className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">
                  {nodes.filter(n => n.battery < 20).length} Low Battery
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              variant={viewMode === 'grid' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              Grid View
            </Button>
            <Button 
              variant={viewMode === 'table' ? 'default' : 'ghost'} 
              size="sm"
              onClick={() => setViewMode('table')}
            >
              Table View
            </Button>
          </div>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {nodes.map((node) => (
            <Card key={node.id} className="group hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(node.status)}
                      <CardTitle className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        {node.id}
                      </CardTitle>
                    </div>
                    <div className="flex items-center gap-3">
                      {getHealthBadge(node.health)}
                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3 w-3" />
                        {formatLastPing(node.lastPing)}
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <Settings className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Battery Status */}
                <div className={cn("rounded-lg p-4 transition-colors", getBatteryBackground(node.battery))}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <BatteryWarning className={cn("h-5 w-5", getBatteryColor(node.battery))} />
                      <span className="font-medium text-slate-700 dark:text-slate-300">Battery</span>
                    </div>
                    <span className={cn("font-bold text-lg", getBatteryColor(node.battery))}>
                      {node.battery}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div 
                      className={cn("h-2 rounded-full transition-all duration-500", 
                        node.battery >= 60 ? "bg-emerald-500" :
                        node.battery >= 30 ? "bg-amber-500" : "bg-red-500"
                      )}
                      style={{ width: `${Math.max(node.battery, 5)}%` }}
                    />
                  </div>
                </div>

                {/* Location with Map View */}
                {node.location && (
                  <div className="bg-slate-50 dark:bg-slate-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-5 w-5 text-blue-500" />
                        <span className="font-medium text-slate-700 dark:text-slate-300">Location</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openLocationOnMap(node.location!.x, node.location!.y, node.id)}
                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:bg-blue-900/20 transition-colors"
                      >
                        <ExternalLink className="h-4 w-4 mr-1" />
                        View on Map
                      </Button>
                    </div>
                    <div className="space-y-2">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Longitude:</span>
                          <div className="font-mono bg-white dark:bg-slate-900 px-2 py-1 rounded border mt-1">
                            {node.location.x}°
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Latitude:</span>
                          <div className="font-mono bg-white dark:bg-slate-900 px-2 py-1 rounded border mt-1">
                            {node.location.y}°
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-200 dark:border-slate-700">
                        📍 Click "View on Map" to open in your preferred map application
                      </div>
                    </div>
                  </div>
                )}

                {/* System Metrics */}
                {node.metrics && (
                  <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-700">
                    <h4 className="text-sm font-medium text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      System Metrics
                    </h4>
                    
                    <div className="grid grid-cols-2 gap-3">
                      {node.metrics.cpuTemperature && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Thermometer className={cn("h-3 w-3", 
                              node.metrics.cpuTemperature > 70 ? "text-red-500" :
                              node.metrics.cpuTemperature > 60 ? "text-amber-500" : "text-emerald-500"
                            )} />
                            <span className="text-xs text-slate-600 dark:text-slate-400">CPU Temp</span>
                          </div>
                          <span className={cn("text-sm font-medium",
                            node.metrics.cpuTemperature > 70 ? "text-red-600 dark:text-red-400" :
                            node.metrics.cpuTemperature > 60 ? "text-amber-600 dark:text-amber-400" : 
                            "text-emerald-600 dark:text-emerald-400"
                          )}>
                            {node.metrics.cpuTemperature}°C
                          </span>
                        </div>
                      )}

                      {node.metrics.diskUsage && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <HardDrive className={cn("h-3 w-3",
                              node.metrics.diskUsage > 90 ? "text-red-500" :
                              node.metrics.diskUsage > 80 ? "text-amber-500" : "text-emerald-500"
                            )} />
                            <span className="text-xs text-slate-600 dark:text-slate-400">Storage</span>
                          </div>
                          <span className={cn("text-sm font-medium",
                            node.metrics.diskUsage > 90 ? "text-red-600 dark:text-red-400" :
                            node.metrics.diskUsage > 80 ? "text-amber-600 dark:text-amber-400" : 
                            "text-emerald-600 dark:text-emerald-400"
                          )}>
                            {node.metrics.diskUsage}%
                          </span>
                        </div>
                      )}

                      {node.metrics.memoryUsage && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Cpu className={cn("h-3 w-3",
                              node.metrics.memoryUsage > 85 ? "text-red-500" :
                              node.metrics.memoryUsage > 70 ? "text-amber-500" : "text-emerald-500"
                            )} />
                            <span className="text-xs text-slate-600 dark:text-slate-400">Memory</span>
                          </div>
                          <span className={cn("text-sm font-medium",
                            node.metrics.memoryUsage > 85 ? "text-red-600 dark:text-red-400" :
                            node.metrics.memoryUsage > 70 ? "text-amber-600 dark:text-amber-400" : 
                            "text-emerald-600 dark:text-emerald-400"
                          )}>
                            {node.metrics.memoryUsage}%
                          </span>
                        </div>
                      )}

                      {node.metrics.uptime && (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1">
                            <Zap className="h-3 w-3 text-blue-500" />
                            <span className="text-xs text-slate-600 dark:text-slate-400">Uptime</span>
                          </div>
                          <span className="text-sm font-medium text-blue-600 dark:text-blue-400">
                            {Math.floor(node.metrics.uptime)}h
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Node ID</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>Battery</TableHead>
                  <TableHead>Last Ping</TableHead>
                  <TableHead>Location</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nodes.map((node) => (
                  <TableRow key={node.id}>
                    <TableCell className="font-medium">{node.id}</TableCell>
                    <TableCell>{getStatusIcon(node.status)} <span className="ml-2 capitalize">{node.status}</span></TableCell>
                    <TableCell>{getHealthBadge(node.health)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <BatteryWarning className={cn("h-4 w-4", getBatteryColor(node.battery))} />
                        <span className={cn(getBatteryColor(node.battery))}>{node.battery}%</span>
                      </div>
                    </TableCell>
                    <TableCell>{formatLastPing(node.lastPing)}</TableCell>
                    <TableCell>
                      {node.location ? `(${node.location.x}, ${node.location.y})` : 'N/A'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
