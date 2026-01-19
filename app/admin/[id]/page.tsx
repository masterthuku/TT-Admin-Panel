
// app/admin/[id]/page.tsx
import { currentUser } from '@clerk/nextjs/server';
import { redirect, notFound } from 'next/navigation';
import connectDB from '@/lib/db';

import Image from 'next/image';
import User from '@/app/models/User';
import Car from '@/lib/models/Car';


export const dynamic = 'force-dynamic';

export default async function UserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  // ← Important: params is now a Promise → await it first!
  const { id } = await params;

  const clerkUser = await currentUser();
  if (!clerkUser) {
    redirect('/sign-in');
  }

  await connectDB();

  const user = await User.findById(id).lean();

  if (!user) {
    notFound();
  }

  // Fetch vehicle info if selectedCar exists
  let vehicleInfo = null;
  if (user.selectedCar) {
    const car = await Car.findById(user.selectedCar)
      .select('make modelName registration')
      .lean();
    if (car) {
      vehicleInfo = {
        name: `${car.make} ${car.modelName || ''}`.trim() || 'Unknown Vehicle',
        registration: car.registration || '—',
      };
    }
  }

  return (
    <div className="container mx-auto py-10 px-4 sm:px-6 lg:px-8 max-w-5xl">
      <h1 className="text-3xl font-bold mb-8">
        {user.isCorporate
          ? user.organizationName || 'Organization'
          : `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Customer'}
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Basic Information */}
        <div className="space-y-6">
          <div className="bg-white rounded-lg border p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Type</dt>
                <dd>{user.isCorporate ? 'Corporate' : 'Individual'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Phone</dt>
                <dd>{user.phone}</dd>
              </div>
              {user.dob && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Date of Birth</dt>
                  <dd>{new Date(user.dob).toLocaleDateString()}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* NEW: Booking Information */}
          <div className="bg-white rounded-lg border p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">Booking Information</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">Vehicle Booked</dt>
                <dd className="font-medium">
                  {vehicleInfo ? vehicleInfo.name : '—'}
                  {vehicleInfo?.registration && (
                    <span className="text-xs text-gray-500 block">
                      Reg: {vehicleInfo.registration}
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Pickup Date & Time</dt>
                <dd>
                  {user.pickupDate
                    ? new Date(user.pickupDate).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">Return Date & Time</dt>
                <dd>
                  {user.returnDate
                    ? new Date(user.returnDate).toLocaleString('en-GB', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '—'}
                </dd>
              </div>
            </dl>
          </div>

          {/* License & ID Information */}
          <div className="bg-white rounded-lg border p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-4">License & Identification</h2>
            <dl className="space-y-4">
              <div>
                <dt className="text-sm font-medium text-gray-500">License Number</dt>
                <dd>{user.licenseNumber || '—'}</dd>
              </div>
              {user.licenseExpiration && (
                <div>
                  <dt className="text-sm font-medium text-gray-500">Expiration Date</dt>
                  <dd>{new Date(user.licenseExpiration).toLocaleDateString()}</dd>
                </div>
              )}
              <div>
                <dt className="text-sm font-medium text-gray-500">ID Type</dt>
                <dd>{user.idType || '—'}</dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-gray-500">ID Number</dt>
                <dd>{user.idNumber || '—'}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Uploaded Documents */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold">Uploaded Documents</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {user.licenseFrontUrl && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 p-3 font-medium">License Front</div>
                <Image
                  src={user.licenseFrontUrl}
                  alt="License Front"
                  width={500}
                  height={375}
                  className="w-full h-auto object-contain"
                />
              </div>
            )}
            {user.idFrontUrl && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 p-3 font-medium">ID Front</div>
                <Image
                  src={user.idFrontUrl}
                  alt="ID Front"
                  width={500}
                  height={375}
                  className="w-full h-auto object-contain"
                />
              </div>
            )}
            {user.idBackUrl && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 p-3 font-medium">ID Back</div>
                <Image
                  src={user.idBackUrl}
                  alt="ID Back"
                  width={500}
                  height={375}
                  className="w-full h-auto object-contain"
                />
              </div>
            )}
            {user.photoUrl && (
              <div className="border rounded-lg overflow-hidden">
                <div className="bg-gray-50 p-3 font-medium">Passport Photo</div>
                <Image
                  src={user.photoUrl}
                  alt="Passport Photo"
                  width={400}
                  height={400}
                  className="w-full h-auto object-contain"
                />
              </div>
            )}

            {!user.licenseFrontUrl && !user.idFrontUrl && !user.idBackUrl && !user.photoUrl && (
              <p className="col-span-2 text-center py-12 text-gray-500">
                No documents uploaded by this customer
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}