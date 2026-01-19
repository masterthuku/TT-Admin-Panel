// app/admin/cars/page.tsx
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
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Trash2, Plus, Home } from "lucide-react";
import { revalidatePath } from "next/cache";
import Link from "next/link";
import Car from "@/lib/models/Car";

export const dynamic = "force-dynamic";

// Server Action: Delete car (safe version)
async function deleteCarAction(id: string) {
  "use server";
  try {
    await connectDB();
    await Car.findByIdAndDelete(id);
    revalidatePath("/admin/cars");
    return { success: true };
  } catch (error) {
    console.error("Delete failed:", error);
    return { success: false, error: "Failed to delete vehicle" };
  }
}

// Server Action: Toggle status
async function toggleCarStatusAction(
  id: string,
  newStatus: "Available" | "Booked",
) {
  "use server";
  try {
    await connectDB();
    await Car.findByIdAndUpdate(id, { status: newStatus });
    revalidatePath("/admin/cars");
    return { success: true };
  } catch (error) {
    console.error("Status toggle failed:", error);
    return { success: false };
  }
}

export default async function CarsListPage() {
  const clerkUser = await currentUser();
  if (!clerkUser) {
    redirect("/sign-in");
  }

  await connectDB();

  const cars = await Car.find({}).sort({ createdAt: -1 }).lean().exec();

  const plainCars = cars.map((car) => ({
    ...car,
    _id: car._id.toString(),
    createdAt: car.createdAt.toISOString(),
    updatedAt: car.updatedAt.toISOString(),
  }));

  return (
    <div className="container mx-auto py-10 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Vehicle Inventory
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage all registered vehicles
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild className="gap-2" size={"sm"}>
            <Link href="/admin/cars/new">
              <Plus className="h-4 w-4" />
              Add New Vehicle
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link href="/">
              <Home className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border bg-white shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="h-12 px-6">Vehicle</TableHead>
              <TableHead className="h-12 px-6">Color</TableHead>
              <TableHead className="h-12 px-6">Registration</TableHead>
              <TableHead className="h-12 px-6">Year</TableHead>
              <TableHead className="h-12 px-6">Daily Price (KSh)</TableHead>
              <TableHead className="h-12 px-6">Status</TableHead>
              <TableHead className="h-12 px-6 text-center">
                Toggle Status
              </TableHead>
              <TableHead className="h-12 px-6 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plainCars.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="h-32 text-center text-muted-foreground"
                >
                  No vehicles added yet
                </TableCell>
              </TableRow>
            ) : (
              plainCars.map((car) => (
                <TableRow
                  key={car._id}
                  className="hover:bg-muted/30 transition-colors"
                >
                  <TableCell className="px-6 py-4 font-medium">
                    {car.make} {car.modelName}
                  </TableCell>
                  <TableCell className="px-6 py-4 capitalize">
                    {car.color}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    {car.registration}
                  </TableCell>
                  <TableCell className="px-6 py-4">{car.year}</TableCell>
                  <TableCell className="px-6 py-4">
                    {car.dailyPrice.toLocaleString()}
                  </TableCell>
                  <TableCell className="px-6 py-4">
                    <Badge
                      variant={
                        car.status === "Available" ? "default" : "secondary"
                      }
                      className="capitalize"
                    >
                      {car.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-6 py-4 text-center">
                    <Switch
                      checked={car.status === "Booked"}
                      onCheckedChange={async (checked) => {
                        "use server";
                        await toggleCarStatusAction(
                          car._id,
                          checked ? "Booked" : "Available",
                        );
                      }}
                      disabled={car.status === "Maintenance"}
                    />
                  </TableCell>
                  <TableCell className="px-6 py-4 text-right">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Vehicle?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete{" "}
                            <span className="font-medium">
                              {car.make} {car.modelName} ({car.registration})
                            </span>
                            . This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          {/* Fixed: Use form + server action + revalidatePath */}
                          <form
                            action={async () => {
                              "use server";
                              const result = await deleteCarAction(car._id);
                              if (result.success) {
                                revalidatePath("/admin/cars");
                              }
                            }}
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
    </div>
  );
}
