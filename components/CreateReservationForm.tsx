// Create reservation form component

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiClient } from '@/lib/api';
import { revalidateReservations } from '@/app/actions';
import type { Space, ApiError } from '@/types';
import ErrorAlert from './ErrorAlert';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { Button } from './ui/button';

interface CreateReservationFormProps {
  spaces: Space[];
  preselectedSpaceId?: string;
  onSuccess?: () => void;
}

const reservationSchema = z
  .object({
    spaceId: z.string().min(1, 'Please select a space'),
    clientEmail: z.string().email('Please enter a valid email'),
    startsAt: z.string().min(1, 'Start date and time is required'),
    endsAt: z.string().min(1, 'End date and time is required'),
  })
  .refine(
    (data) => {
      if (!data.startsAt || !data.endsAt) return true;
      const start = new Date(data.startsAt);
      const end = new Date(data.endsAt);
      return end > start;
    },
    {
      message: 'End date and time must be after start date and time',
      path: ['endsAt'],
    }
  )
  .refine(
    (data) => {
      if (!data.startsAt) return true;
      const start = new Date(data.startsAt);
      return start > new Date();
    },
    {
      message: 'Start date and time cannot be in the past',
      path: ['startsAt'],
    }
  );

type ReservationFormValues = z.infer<typeof reservationSchema>;

export default function CreateReservationForm({
  spaces,
  preselectedSpaceId,
  onSuccess,
}: CreateReservationFormProps) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [success, setSuccess] = useState(false);

  const form = useForm<ReservationFormValues>({
    resolver: zodResolver(reservationSchema),
    defaultValues: {
      spaceId: preselectedSpaceId || '',
      clientEmail: '',
      startsAt: '',
      endsAt: '',
    },
  });

  const handleSubmit = async (values: ReservationFormValues) => {
    setError(null);
    setSuccess(false);
    setSubmitting(true);

    const selectedSpace = spaces.find((s) => s.id === values.spaceId);

    try {
      await apiClient.createReservation({
        spaceId: values.spaceId,
        locationId: selectedSpace?.locationId ?? '1',
        clientEmail: values.clientEmail,
        reservationAt: new Date().toISOString(),
        startsAt: new Date(values.startsAt).toISOString(),
        endsAt: new Date(values.endsAt).toISOString(),
      });

      setSuccess(true);
      form.reset({
        spaceId: preselectedSpaceId || '',
        clientEmail: '',
        startsAt: '',
        endsAt: '',
      });

      // Revalidate reservations cache
      await revalidateReservations();

      setTimeout(() => {
        setSuccess(false);
        if (onSuccess) {
          onSuccess();
        } else {
          router.push('/reservations');
        }
      }, 1500);
    } catch (err: any) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-6"
      >
        <ErrorAlert error={error} onDismiss={() => setError(null)} />

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
            Reservation created successfully!
          </div>
        )}

        <FormField
          control={form.control}
          name="spaceId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Space *</FormLabel>
              <Select
                disabled={!!preselectedSpaceId || submitting}
                onValueChange={field.onChange}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a space" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {spaces.map((space) => (
                    <SelectItem key={space.id} value={space.id}>
                      {space.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="clientEmail"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email *</FormLabel>
              <FormControl>
                <Input
                  type="email"
                  placeholder="client@example.com"
                  disabled={submitting}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="startsAt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date and Time *</FormLabel>
                <FormControl>
                  <Input
                    type="datetime-local"
                    disabled={submitting}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="endsAt"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Date and Time *</FormLabel>
                <FormControl>
                  <Input
                    type="datetime-local"
                    disabled={submitting}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="w-full"
        >
          {submitting ? 'Creating reservation...' : 'Create Reservation'}
        </Button>
      </form>
    </Form>
  );
}

