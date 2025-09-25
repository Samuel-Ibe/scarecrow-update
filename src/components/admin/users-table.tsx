'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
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
import { MoreHorizontal, User, UserCheck, UserX } from "lucide-react";
import { mockUsers } from '@/lib/admin-mock-data';
import type { MockUser } from '@/lib/admin-mock-data';
import { format } from 'date-fns';

export default function UsersTable() {
  const router = useRouter();
  const [users, setUsers] = useState<MockUser[]>(mockUsers);

  const handleEditUser = (userId: string) => {
    router.push(`/admin/users/${userId}/edit`);
  };
  
  const handleDeactivateUser = (userId: string) => {
    // In a real app, this would make an API call
    console.log(`Deactivating user ${userId}`);
  };

  const getRoleBadge = (role: MockUser['role']) => {
    const variants = {
      admin: "bg-purple-100 text-purple-800",
      viewer: "bg-blue-100 text-blue-800",
    }
    return (
      <Badge className={variants[role] || variants.viewer}>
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
              <TableHead>Role</TableHead>
              <TableHead>Farm</TableHead>
              <TableHead>Nodes</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.uid}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{getRoleBadge(user.role)}</TableCell>
                <TableCell>{user.farmName}</TableCell>
                <TableCell>{user.nodes}</TableCell>
                <TableCell>{format(new Date(user.lastLogin), 'PPpp')}</TableCell>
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
                      <DropdownMenuItem>View Farm Details</DropdownMenuItem>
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
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
