'use server';

import { revalidateTag } from 'next/cache';

export async function revalidateReservations() {
  revalidateTag('reservations', 'max');
}

