/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/page.tsx
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import connectDB from '@/lib/db';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Users, UserCheck, Building2, CalendarDays, ArrowRight, Car as CarIcon } from 'lucide-react';
import Link from 'next/link';
import User from './models/User';
import Car from "@/lib/models/Car";


export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const clerkUser = await currentUser();
  if (!clerkUser) {
    redirect('/sign-in');
  }

  await connectDB();

  // Get user stats
  const totalUsers = await User.countDocuments();
  const recentUsers = await User.find({})
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  const individualCount = await User.countDocuments({ isCorporate: false });
  const corporateCount = await User.countDocuments({ isCorporate: true });

  // NEW: Get car stats
  const totalCars = await Car.countDocuments();
  const availableCars = await Car.countDocuments({ status: 'Available' });

  return (
    <div className="container mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Welcome back, {clerkUser.firstName || 'Admin'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          {/* Add Clerk UserButton here if you want profile/sign-out */}
          {/* <UserButton afterSignOutUrl="/" /> */}
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground mt-1">
              All registered clients
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Individuals</CardTitle>
            <UserCheck className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{individualCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Personal clients
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Corporate</CardTitle>
            <Building2 className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{corporateCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Business clients
            </p>
          </CardContent>
        </Card>

        {/* REPLACED: Now shows car stats instead of "Recent" */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fleet</CardTitle>
            <CarIcon className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{availableCars}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Available / {totalCars} total cars
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Registrations Table (KEPT UNCHANGED) */}
      <Card className="mb-10">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Registrations</CardTitle>
            <CardDescription>
              Latest 5 customers who registered
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin">
              View All Customers <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name / Organization</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    No recent registrations
                  </TableCell>
                </TableRow>
              ) : (
                recentUsers.map((user: any) => (
                  <TableRow key={user._id.toString()}>
                    <TableCell className="font-medium">
                      {user.isCorporate
                        ? user.organizationName || 'Unnamed Org'
                        : `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unnamed'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={user.isCorporate ? "default" : "secondary"}>
                        {user.isCorporate ? 'Corporate' : 'Individual'}
                      </Badge>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{user.phone}</TableCell>
                    <TableCell>
                      {new Date(user.createdAt).toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/admin/${user._id}`}>
                          View
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              All Customers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              View, search, and manage all registered customers
            </p>
            <Button asChild>
              <Link href="/admin">
                Go to Customers List
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CarIcon className="h-5 w-5" />
              Vehicle Inventory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              View, manage, and update vehicle status
            </p>
            <Button asChild>
              <Link href="/admin/cars">
                Go to Cars Page
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Add more quick action cards as needed */}
      </div>
    </div>
  );
}