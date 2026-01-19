// app/admin/cars/new/page.tsx
import AddCarForm from '@/components/AddCarForm';
import { currentUser } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';


export default async function NewCarPage() {
  const user = await currentUser();
  if (!user) redirect('/sign-in');

  // Optional: restrict to admin users only
  // if (!user.publicMetadata.isAdmin) redirect('/admin');

  return (
    <div className="container mx-auto py-10 px-4">
      <h1 className="text-3xl font-bold mb-8">Add New Vehicle</h1>
      <AddCarForm />
    </div>
  );
}