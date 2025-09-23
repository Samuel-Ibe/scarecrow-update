
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Trash2, Pencil, UserPlus, Tractor } from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { mockUsers as initialMockUsers, type MockUser } from '@/lib/admin-mock-data';
import { formatDistanceToNow } from 'date-fns';

const UserSchema = z.object({
  name: z.string().min(1, { message: "Name is required." }),
  email: z.string().email({ message: "Invalid email address." }),
  role: z.enum(['admin', 'viewer'], { required_error: "Role is required." }),
});


export default function UsersTable() {
  const { toast } = useToast();
  const router = useRouter();
  const [users, setUsers] = useState<MockUser[]>(initialMockUsers);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<MockUser | null>(null);
  const [editingUser, setEditingUser] = useState<MockUser | null>(null);

  const form = useForm<z.infer<typeof UserSchema>>({
    resolver: zodResolver(UserSchema),
  });

  const onSubmit = (data: z.infer<typeof UserSchema>) => {
    if (editingUser) {
      // Edit existing user's personal info
      const updatedUsers = users.map(user => 
        user.uid === editingUser.uid 
        ? { ...user, ...data }
        : user
      );
      setUsers(updatedUsers);
      toast({ title: "User Updated", description: `${data.name}'s details have been updated.` });
    } else {
      // Add new user
      const newUser: MockUser = {
        uid: `user${Math.floor(Math.random() * 1000)}`, // Generate a random ID for mock purposes
        lastLogin: new Date().toISOString(),
        farmName: data.role === 'admin' ? 'N/A' : 'New Farm',
        nodes: data.role === 'admin' ? 0 : 0,
        ...data,
      };
      setUsers(prev => [...prev, newUser]);
      toast({ title: "User Added", description: `${data.name} has been added.` });
    }
    
    setIsFormOpen(false);
    setEditingUser(null);
    form.reset();
  };

  const handleEditClick = (user: MockUser) => {
    setEditingUser(user);
    form.reset({
      name: user.name,
      email: user.email,
      role: user.role,
    });
    setIsFormOpen(true);
  };
  
  const handleAddClick = () => {
    setEditingUser(null);
    form.reset({ name: '', email: '', role: 'viewer' });
    setIsFormOpen(true);
  };

  const handleEditFarmClick = (user: MockUser) => {
    if (user.role === 'viewer') {
      router.push(`/admin/users/${user.uid}/edit`);
    }
  };

  const handleDelete = (uid: string) => {
    setUsers(users.filter(user => user.uid !== uid));
    setUserToDelete(null);
    toast({ title: "User Deleted", variant: "destructive" });
  };


  const getRoleBadge = (role: 'admin' | 'viewer' | undefined) => {
    switch (role) {
      case 'admin':
        return <Badge variant="destructive">Admin</Badge>;
      case 'viewer':
        return <Badge variant="secondary">Viewer</Badge>;
      default:
        return <Badge>Unknown</Badge>
    }
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex justify-end mb-4">
          <Button onClick={handleAddClick}>
            <UserPlus className="mr-2 h-4 w-4"/>
            Add User
          </Button>
        </div>

        {/* Form Dialog for Personal Info */}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{editingUser ? 'Edit Personal Details' : 'Add New User'}</DialogTitle>
                    <DialogDescription>
                        {editingUser ? 'Update the personal details for this user.' : 'Enter the details for the new user.'}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField control={form.control} name="name" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl><Input placeholder="Jane Doe" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                         <FormField control={form.control} name="email" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl><Input type="email" placeholder="jane.d@example.com" {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                        )}/>
                         <FormField control={form.control} name="role" render={({ field }) => (
                            <FormItem>
                                <FormLabel>Role</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                        <SelectTrigger><SelectValue placeholder="Select a role" /></SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        <SelectItem value="viewer">Viewer</SelectItem>
                                        <SelectItem value="admin">Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}/>
                        <DialogFooter>
                            <Button type="submit">
                                {editingUser ? 'Save Changes' : 'Create User'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
        
        {/* Delete Confirmation Dialog */}
        <AlertDialog open={!!userToDelete} onOpenChange={() => setUserToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the user <span className="font-bold">{userToDelete?.name}</span>.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(userToDelete!.uid)}>
                        Delete
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Farm</TableHead>
              <TableHead>Nodes</TableHead>
              <TableHead>Last Login</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user: MockUser) => (
              <TableRow key={user.uid}>
                <TableCell className="font-medium">{user.name}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{getRoleBadge(user.role)}</TableCell>
                <TableCell>{user.farmName}</TableCell>
                <TableCell>{user.nodes}</TableCell>
                <TableCell>{formatDistanceToNow(new Date(user.lastLogin), { addSuffix: true })}</TableCell>
                <TableCell className="text-right">
                   <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                           <DropdownMenuItem onClick={() => handleEditClick(user)}>
                                <Pencil className="mr-2 h-4 w-4"/>
                                Edit Personal Details
                           </DropdownMenuItem>
                           {user.role === 'viewer' && (
                            <DropdownMenuItem onClick={() => handleEditFarmClick(user)}>
                                <Tractor className="mr-2 h-4 w-4"/>
                                Edit Farm Details
                            </DropdownMenuItem>
                           )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => setUserToDelete(user)}>
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete User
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
    
