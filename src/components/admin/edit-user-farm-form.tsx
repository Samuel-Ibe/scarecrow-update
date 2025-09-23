
'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import type { MockUser } from '@/lib/admin-mock-data';

const FarmSchema = z.object({
  name: z.string().min(1, { message: "Farm name is required." }),
  size: z.string().min(1, { message: "Farm size is required." }),
  latitude: z.string().min(1, { message: "Latitude is required." }),
  longitude: z.string().min(1, { message: "Longitude is required." }),
});

interface EditUserFarmFormProps {
  user: MockUser;
}

export default function EditUserFarmForm({ user }: EditUserFarmFormProps) {
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof FarmSchema>>({
    resolver: zodResolver(FarmSchema),
    defaultValues: {
      name: user.farmInfo?.name || '',
      size: user.farmInfo?.size || '',
      latitude: user.farmInfo?.latitude || '',
      longitude: user.farmInfo?.longitude || '',
    },
  });

  const onSubmit = (data: z.infer<typeof FarmSchema>) => {
    // In a real app, you would make an API call to update the database.
    // Here, we'll just show a toast and navigate back.
    console.log("Updating farm details for user:", user.uid, "with data:", data);

    toast({
      title: "Farm Details Updated",
      description: `Farm information for ${user.name} has been saved.`,
    });

    // Navigate back to the users list after successful submission
    router.push('/admin/users');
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
            <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
