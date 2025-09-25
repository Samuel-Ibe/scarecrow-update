'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, onSnapshot, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Loader2, 
  AlertTriangle, 
  Users, 
  TreePine, 
  MapPin, 
  ExternalLink,
  Edit,
  Trash2
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { User as UserType } from '@/lib/types';

export default function UsersTable() {
  const router = useRouter();
  const { toast } = useToast();

  const [users, setUsers] = useState<UserType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    const usersRef = collection(db, "users");
    const q = query(usersRef, orderBy("name", "asc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const usersData: UserType[] = [];
      querySnapshot.forEach((doc) => {
        usersData.push({ uid: doc.id, ...doc.data() } as UserType);
      });
      setUsers(usersData);
      setLoading(false);
      setError(null);
    }, (err: any) => {
      console.error("Error fetching users:", err);
      setError(`Failed to load users: ${err.message}`);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const openLocationOnMap = (longitude?: string, latitude?: string, farmName?: string) => {
    if (!longitude || !latitude) return;
    const mapUrl = `https://maps.google.com/maps?q=${latitude},${longitude}&t=h&z=16`;
    window.open(mapUrl, '_blank');
  };

  const handleEditUser = (userId: string) => {
    router.push(`/admin/users/${userId}/edit`);
  };

  const handleDeleteUser = async (userId: string, userName?: string | null) => {
    if (!confirm(`Are you sure you want to delete user "${userName || userId}"? This action cannot be undone.`)) {
      return;
    }
    
    try {
      await deleteDoc(doc(db, "users", userId));
      toast({ 
        title: "User deleted", 
        description: `${userName || 'The user'} has been removed from the system.` 
      });
    } catch (err: any) {
      console.error("Error deleting user:", err);
      toast({ 
        variant: "destructive", 
        title: "Delete failed", 
        description: err.message 
      });
    }
  };

  const getRoleBadge = (role?: string) => {
    const variants = {
      admin: "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-800",
      device: "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800",
      farmer: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800"
    };
    const displayRole = role || 'farmer';
    return (
      <Badge className={cn("border text-xs font-semibold", variants[displayRole as keyof typeof variants] || variants.farmer)}>
        {displayRole.toUpperCase()}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 rounded-xl border">
        <div className="text-center space-y-4">
          <Loader2 className="h-12 w-12 animate-spin text-blue-500 mx-auto" />
          <h3 className="text-lg font-semibold">Loading Users</h3>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="border-red-200 bg-red-50/50 dark:border-red-800 dark:bg-red-950/50">
        <CardContent className="pt-6">
            <div className="text-center space-y-2">
                <AlertTriangle className="h-12 w-12 text-red-500 mx-auto" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-300">Error Loading Users</h3>
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {users.map((user) => (
          <Card key={user.uid} className="group hover:shadow-xl transition-all duration-300 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
            <CardContent className="pt-6">
                <div className="flex flex-col h-full">
                     {/* User Info */}
                    <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                            <h3 className="font-semibold text-xl">{user.name || 'Unnamed User'}</h3>
                            {getRoleBadge(user.role)}
                        </div>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                        
                        {/* Farm Info */}
                        {user.farmInfo && (
                        <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                            <div className="flex items-center justify-between">
                            <h4 className="font-medium flex items-center gap-2">
                                <TreePine className="h-4 w-4" />
                                {user.farmInfo.name || 'Unnamed Farm'}
                            </h4>
                            {user.farmInfo.latitude && user.farmInfo.longitude && (
                                <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openLocationOnMap(
                                    user.farmInfo!.longitude, 
                                    user.farmInfo!.latitude, 
                                    user.farmInfo!.name
                                )}
                                className="text-blue-600 hover:text-blue-700 h-auto p-1"
                                >
                                <MapPin className="h-4 w-4 mr-1" />
                                <ExternalLink className="h-3 w-3" />
                                </Button>
                            )}
                            </div>
                            <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                    <span className="text-muted-foreground">Size:</span>
                                    <p>{user.farmInfo.size || 'N/A'}</p>
                                </div>
                                <div className="font-mono">
                                    <span className="text-muted-foreground">Lat/Lon:</span>
                                    <p>{user.farmInfo.latitude || 'N/A'}, {user.farmInfo.longitude || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 mt-6">
                        <Button
                        variant="outline"
                        onClick={() => handleEditUser(user.uid)}
                        className="w-full"
                        >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                        </Button>
                        <Button
                        variant="destructive"
                        onClick={() => handleDeleteUser(user.uid, user.name)}
                        className="w-full"
                        >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete
                        </Button>
                    </div>
                </div>
            </CardContent>
          </Card>
        ))}
         {users.length === 0 && (
            <div className="md:col-span-2 xl:col-span-3">
                 <Card className="flex items-center justify-center h-48">
                    <div className="text-center">
                        <Users className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                        <p className="text-muted-foreground">No users found.</p>
                    </div>
                </Card>
            </div>
         )}
      </div>
    </div>
  );
}
