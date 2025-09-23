'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/auth-context';
import { getDB } from '@/lib/firebase';
import type { FarmInfo } from '@/lib/types';
import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/page-header';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const { user, logout, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [farmInfo, setFarmInfo] = useState<FarmInfo | null>(null);
  const [initialFarmInfo, setInitialFarmInfo] = useState<FarmInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/signin');
      return;
    }

    const fetchFarmInfo = async () => {
      try {
        const db = await getDB();
        const q = query(collection(db, "farms"), where("ownerUid", "==", user.uid));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          const farmData = querySnapshot.docs[0].data() as FarmInfo;
          setFarmInfo(farmData);
          setInitialFarmInfo(farmData);
        } else {
          // This is a fallback in case signup failed to create a farm.
          const farmId = `${user.uid}-farm`;
          const newFarm: FarmInfo = {
            id: farmId,
            ownerUid: user.uid,
            name: `${user.name}'s Farm`,
            size: 'Not set',
            location: { latitude: '0', longitude: '0' },
          };
          const farmRef = doc(db, 'farms', farmId);
          await setDoc(farmRef, newFarm);
          setFarmInfo(newFarm);
          setInitialFarmInfo(newFarm);
        }
      } catch (error) {
        console.error("Failed to fetch or create farm info:", error);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Could not load your farm information.",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchFarmInfo();
  }, [user, authLoading, router, toast]);
  
  const handleFarmInfoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!farmInfo) return;
      const { name, value } = e.target;
      if (name.includes('.')) {
          const [parent, child] = name.split('.');
          setFarmInfo({
              ...farmInfo,
              [parent]: { ...farmInfo[parent as keyof FarmInfo] as object, [child]: value }
          });
      } else {
          setFarmInfo({ ...farmInfo, [name]: value });
      }
  };

  const handleSaveChanges = async () => {
    if (!farmInfo || !user) return;
    setIsSaving(true);
    try {
      const db = await getDB();
      const farmRef = doc(db, "farms", farmInfo.id);
      await updateDoc(farmRef, {
        name: farmInfo.name,
        size: farmInfo.size,
        location: farmInfo.location,
      });
      setInitialFarmInfo(farmInfo); // Update initial state to new saved state
      toast({
        title: "Success",
        description: "Your farm information has been updated.",
      });
    } catch (error) {
      console.error("Failed to save farm info:", error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: "Could not save your farm information.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push('/signin');
  };

  const isChanged = JSON.stringify(farmInfo) !== JSON.stringify(initialFarmInfo);

  if (loading || authLoading) {
    return (
      <div className="space-y-8">
        <PageHeader title="Settings" description="Manage your account and farm details." />
        <Card>
          <CardHeader>
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-64" />
          </CardHeader>
          <CardContent className="space-y-4">
             <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
          </CardContent>
          <CardContent className="space-y-4">
             <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Settings" description="Manage your account and farm details." />

      <Card>
        <CardHeader>
          <CardTitle>Account Information</CardTitle>
          <CardDescription>Your personal account details. This information is private.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input value={user?.name || ''} disabled />
          </div>
          <div className="space-y-2">
            <Label>Email</Label>
            <Input value={user?.email || ''} disabled />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Farm Information</CardTitle>
          <CardDescription>Details about the farm you are monitoring.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="space-y-2">
                <Label htmlFor="name">Farm Name</Label>
                <Input id="name" name="name" value={farmInfo?.name || ''} onChange={handleFarmInfoChange} />
            </div>
             <div className="space-y-2">
                <Label htmlFor="size">Farm Size (e.g., 120 hectares)</Label>
                <Input id="size" name="size" value={farmInfo?.size || ''} onChange={handleFarmInfoChange} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude</Label>
                    <Input id="latitude" name="location.latitude" value={farmInfo?.location?.latitude || ''} onChange={handleFarmInfoChange} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude</Label>
                    <Input id="longitude" name="location.longitude" value={farmInfo?.location?.longitude || ''} onChange={handleFarmInfoChange} />
                </div>
            </div>
        </CardContent>
      </Card>
      
       <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={handleSaveChanges} disabled={!isChanged || isSaving} className="w-full sm:w-auto">
             {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
             Save Changes
          </Button>
           <Button onClick={handleLogout} variant="destructive" className="w-full sm:w-auto">
             Logout
           </Button>
       </div>
    </div>
  );
}
