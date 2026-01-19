

/* eslint-disable @typescript-eslint/no-explicit-any */
// app/admin/page.tsx
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import connectDB from "@/lib/db";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Trash2, AlertCircle, User as UserIcon, X, Home } from "lucide-react";
import Link from "next/link";
import User from "../models/User";
import Car from "@/lib/models/Car";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

const ITEMS_PER_PAGE = 10;

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const clerkUser = await currentUser();
  if (!clerkUser) {
    redirect("/sign-in");
  }

  // Await searchParams (it's a Promise)
  const params = await searchParams;
  const searchQuery = params.q?.trim() || "";
  const currentPage = Number(params.page) || 1;
  const skip = (currentPage - 1) * ITEMS_PER_PAGE;

  let users: any[] = [];
  let totalUsers = 0;
  let errorMessage: string | null = null;

  try {
    await connectDB();

    // Build search filter
    const filter: any = {};
    if (searchQuery) {
      filter.$or = [
        { firstName: { $regex: searchQuery, $options: "i" } },
        { lastName: { $regex: searchQuery, $options: "i" } },
        { organizationName: { $regex: searchQuery, $options: "i" } },
        { phone: { $regex: searchQuery, $options: "i" } },
        { email: { $regex: searchQuery, $options: "i" } },
      ];
    }

    // Total count for pagination
    totalUsers = await User.countDocuments(filter);

    // Fetch paginated users
    users = await User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(ITEMS_PER_PAGE)
      .lean()
      .exec();

    // Enrich with vehicle info
    users = await Promise.all(
      users.map(async (user: any) => {
        let vehicle = null;
        if (user.selectedCar) {
          const car = await Car.findById(user.selectedCar)
            .select("make modelName registration")
            .lean();
          if (car) {
            vehicle = {
              name:
                `${car.make} ${car.modelName || ""}`.trim() ||
                "Unknown Vehicle",
              registration: car.registration || "—",
            };
          }
        }

        return {
          ...user,
          vehicle,
        };
      }),
    );
  } catch (err: any) {
    console.error("Admin dashboard error:", err);
    errorMessage = err.message || "Failed to connect to database";
  }

  // Server Action for deleting a user
  const deleteUserAction = async (id: string) => {
    "use server";
    try {
      await connectDB();
      await User.findByIdAndDelete(id);
      revalidatePath("/admin");
    } catch (error) {
      console.error("Delete failed:", error);
      redirect("/admin?error=delete-failed");
    }
  };
  
  return (
    <div className="container mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Registered Customers
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage all customer registrations
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            <span className="font-medium">
              {clerkUser.firstName} {clerkUser.lastName}
            </span>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <Home className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>

      {/* Error State */}
      {errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-8">
          <div className="flex items-start gap-4">
            <AlertCircle className="h-6 w-6 text-red-600 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-lg font-semibold text-red-800 mb-1">
                Database Error
              </h3>
              <p className="text-red-700">{errorMessage}</p>
              <p className="text-sm text-red-600 mt-2">
                Please check your MongoDB connection string in{" "}
                <code>.env.local</code>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      {!errorMessage && (
        <>
          {/* Search */}
          <div className="mb-6">
            <form method="GET" className="flex-1 flex items-center gap-2">
              <Input
                type="text"
                name="q"
                placeholder="Search by name, organization, phone, or email..."
                defaultValue={searchQuery}
                className="flex-1"
              />
              {searchQuery && (
                <Button
                  type="submit"
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                  title="Clear search"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </form>
          </div>

          <div className="rounded-lg border bg-white shadow-sm overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[300px]">
                    Name / Organization
                  </TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Vehicle Booked</TableHead>
                  <TableHead>Pickup Date & Time</TableHead>
                  <TableHead>Return Date & Time</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead className="text-right pr-6">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={9}
                      className="h-32 text-center text-muted-foreground"
                    >
                      {searchQuery
                        ? "No matching customers found"
                        : "No customers registered yet"}
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user: any) => (
                    <TableRow
                      key={user._id.toString()}
                      className="hover:bg-gray-50"
                    >
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <UserIcon className="h-4 w-4 text-muted-foreground" />
                          {user.isCorporate
                            ? user.organizationName || "Unnamed Organization"
                            : `${user.firstName || ""} ${
                                user.lastName || ""
                              }`.trim() || "Unnamed"}
                        </div>
                      </TableCell>
                      <TableCell>{user.email || "—"}</TableCell>
                      <TableCell>{user.phone}</TableCell>
                      <TableCell>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            user.isCorporate
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {user.isCorporate ? "Corporate" : "Individual"}
                        </span>
                      </TableCell>

                      {/* Vehicle Booked */}
                      <TableCell className="font-medium">
                        {user.vehicle?.name || "—"}
                        {user.vehicle?.registration && (
                          <span className="text-xs text-muted-foreground block">
                            {user.vehicle.registration}
                          </span>
                        )}
                      </TableCell>

                      {/* Pickup Date & Time */}
                      <TableCell>
                        {user.pickupDate
                          ? new Date(user.pickupDate).toLocaleString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </TableCell>

                      {/* Return Date & Time */}
                      <TableCell>
                        {user.returnDate
                          ? new Date(user.returnDate).toLocaleString("en-GB", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "—"}
                      </TableCell>

                      <TableCell>
                        {new Date(user.createdAt).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </TableCell>

                      <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" asChild>
                          <Link href={`/admin/${user._id.toString()}`}>
                            View Details
                          </Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="icon">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This will permanently delete the customer.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <form
                                action={deleteUserAction.bind(
                                  null,
                                  user._id.toString(),
                                )}
                              >
                                <AlertDialogAction
                                  type="submit"
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete
                                </AlertDialogAction>
                              </form>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalUsers > 0 && (
            <div className="mt-6 flex items-center justify-between">
              <Button variant="outline" asChild disabled={currentPage === 1}>
                <Link
                  href={`/admin?page=${currentPage - 1}${
                    searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""
                  }`}
                >
                  Previous
                </Link>
              </Button>

              <span className="text-sm text-muted-foreground">
                Page {currentPage} of {Math.ceil(totalUsers / ITEMS_PER_PAGE)} (
                {totalUsers} total)
              </span>

              <Button
                variant="outline"
                asChild
                disabled={currentPage >= Math.ceil(totalUsers / ITEMS_PER_PAGE)}
              >
                <Link
                  href={`/admin?page=${currentPage + 1}${
                    searchQuery ? `&q=${encodeURIComponent(searchQuery)}` : ""
                  }`}
                >
                  Next
                </Link>
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
