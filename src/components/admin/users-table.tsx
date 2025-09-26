
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { collection, onSnapshot, doc, getDoc, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Loader2 } from "lucide-react";
import type { User } from '@/lib/types';
import { format } from 'date-fns';

type UserWithFarmData = User & {
  lastLogin?: string; // lastLogin is not in our User model from Firestore
  farmName: string;
  nodes: number;
};

export default function UsersTable() {
  const router = useRouter();
  const [users, setUsers] = useState<UserWithFarmData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const usersRef = collection(db, 'users');

    const unsubscribe = onSnapshot(usersRef, async (usersSnapshot) => {
      const usersData: UserWithFarmData[] = await Promise.all(
        usersSnapshot.docs.map(async (userDoc) => {
          const user = userDoc.data() as User;
          
          let farmName = 'N/A';
          let nodes = 0;

          if (user.farmId) {
            try {
              const farmRef = doc(db, 'farms', user.farmId);
              const farmSnap = await getDoc(farmRef);
              if (farmSnap.exists()) {
                farmName = farmSnap.data().name || 'Unnamed Farm';
              }

              const nodesRef = collection(db, `farms/${user.farmId}/nodes`);
              const nodesSnap = await getDocs(nodesRef);
              nodes = nodesSnap.size;
            } catch (e) {
                console.error(`Could not fetch farm details for user ${user.uid}`, e);
            }
          }

          return {
            ...user,
            // lastLogin is not available in Firestore auth/user docs by default
            // This would require a custom solution like a Cloud Function trigger.
            // For now, we'll display a placeholder.
            lastLogin: userDoc.metadata.hasPendingWrites ? new Date().toISOString() : undefined,
            farmName,
            nodes,
          };
        })
      );
      setUsers(usersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleEditUser = (userId: string) => {
    router.push(`/admin/users/${userId}/edit`);
  };

  const handleDeactivateUser = (userId: string) => {
    // In a real app, this would make an API call to disable the user
    console.log(`Deactivating user ${userId}`);
  };

  const getRoleBadge = (role: User['role']) => {
    const variants = {
      admin: "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300",
      viewer: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300",
      farmer: "bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300",
      device: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
    };
    const roleKey = role as keyof typeof variants;
    return (
      <Badge className={variants[roleKey] || variants.device}>
        {role}
      </Badge>
    );
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Farm</TableHead>
              <TableHead>Nodes</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-muted-foreground" />
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">
                        No users found in the system.
                    </TableCell>
                </TableRow>
            ) : (
              users.map((user) => (
                <TableRow key={user.uid}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-muted-foreground">{user.email}</TableCell>
                  <TableCell>{getRoleBadge(user.role)}</TableCell>
                  <TableCell>{user.farmName}</TableCell>
                  <TableCell>{user.nodes}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleEditUser(user.uid)}>
                          Edit User
                        </DropdownMenuItem>
                         {user.farmId && (
                            <DropdownMenuItem onClick={() => router.push(`/admin/users/${user.uid}/edit`)}>
                                View Farm Details
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          className="text-red-600 focus:text-red-600 focus:bg-red-50"
                          onClick={() => handleDeactivateUser(user.uid)}
                        >
                          Deactivate User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
