/* eslint-disable @typescript-eslint/no-explicit-any */
// app/api/admin/cars/route.ts
import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';

import { currentUser } from '@clerk/nextjs/server';
import Car from '@/lib/models/Car';

export async function POST(request: NextRequest) {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // Optional: only allow admins
  // if (!user.publicMetadata.isAdmin) {
  //   return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  // }

  try {
    await connectDB();

    const body = await request.json();

    const car = new Car({
      ...body,
      year: Number(body.year),
      seats: Number(body.seats),
      dailyPrice: Number(body.dailyPrice),
    });

    await car.save();

    return NextResponse.json({ success: true, car });
  } catch (error: any) {
    console.error('Add car error:', error);
    return NextResponse.json(
      { error: 'Failed to add car', message: error.message },
      { status: 500 }
    );
  }
}

