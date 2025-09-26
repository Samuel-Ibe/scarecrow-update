
'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";
import { db } from '@/lib/firebase';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { User } from '@/lib/types';
import { Loader2 } from 'lucide-react';

const FarmSchema = z.object({
  name: z.string().min(1, { message: "Farm name is required." }),
  size: z.string().min(1, { message: "Farm size is required." }),
  latitude: z.string().min(1, { message: "Latitude is required." }),
  longitude: z.string().min(1, { message: "Longitude is required." }),
});

interface EditUserFarmFormProps {
  user: User;
}

export default function EditUserFarmForm({ user }: EditUserFarmFormProps) {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof FarmSchema>>({
    resolver: zodResolver(FarmSchema),
    defaultValues: {
      name: '',
      size: '',
      latitude: '',
      longitude: '',
    },
  });

  const { formState: { isSubmitting }, reset } = form;

  useEffect(() => {
    if (user.farmId) {
      const farmRef = doc(db, 'farms', user.farmId);
      getDoc(farmRef).then(farmSnap => {
        if (farmSnap.exists()) {
          const farmData = farmSnap.data();
          reset({
            name: farmData.name || '',
            // Ensure values are strings for the form
            size: String(farmData.size || ''),
            latitude: String(farmData.latitude || ''),
            longitude: String(farmData.longitude || ''),
          });
        }
      });
    } else if (user.farmInfo) {
        reset({
            name: user.farmInfo.name,
            size: user.farmInfo.size,
            latitude: user.farmInfo.latitude,
            longitude: user.farmInfo.longitude,
        });
    }
  }, [user, reset]);


  const onSubmit = async (data: z.infer<typeof FarmSchema>) => {
    if (!user.farmId) {
        toast({
            variant: "destructive",
            title: "Error",
            description: "This user is not associated with a farm.",
        });
        return;
    }

    try {
        const farmRef = doc(db, 'farms', user.farmId);
        // The form data is all strings, but you might want to store lat/lon as numbers
        const updateData = {
          name: data.name,
          size: data.size,
          latitude: parseFloat(data.latitude) || 0,
          longitude: parseFloat(data.longitude) || 0,
        };

        await setDoc(farmRef, updateData, { merge: true });

        toast({
            title: "Farm Details Updated",
            description: `Farm information for ${user.name} has been saved.`,
        });

        router.push('/admin/users');
        router.refresh();

    } catch (error) {
        console.error("Failed to update farm details:", error);
        toast({
            variant: "destructive",
            title: "Update Failed",
            description: "An error occurred while saving the farm details.",
        });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Farm Details</CardTitle>
        <CardDescription>
          Manage the farm assigned to <span className="font-semibold">{user.name}</span>.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Farm Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Green Valley Farms" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="size"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Farm Size</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., 120 Hectares" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                control={form.control}
                name="latitude"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Latitude</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., 36.7783" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="longitude"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Longitude</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., -119.4179" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button variant="outline" type="button" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
