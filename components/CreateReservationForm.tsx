// Create reservation form component

'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { apiClient } from '@/lib/api';
import type { Space, ApiError } from '@/types';
import ErrorAlert from './ErrorAlert';
import LoadingSpinner from './LoadingSpinner';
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
  onSuccess?: () => void;
  preselectedSpaceId?: string;
}

const reservationSchema = z
  .object({
    spaceId: z.string().min(1, 'Por favor selecciona un espacio'),
    clientEmail: z.string().email('Por favor ingresa un email válido'),
    startsAt: z.string().min(1, 'La fecha de inicio es requerida'),
    endsAt: z.string().min(1, 'La fecha de fin es requerida'),
  })
  .refine(
    (data) => {
      if (!data.startsAt || !data.endsAt) return true;
      const inicio = new Date(data.startsAt);
      const fin = new Date(data.endsAt);
      return fin > inicio;
    },
    {
      message: 'La fecha de fin debe ser posterior a la fecha de inicio',
      path: ['endsAt'],
    }
  )
  .refine(
    (data) => {
      if (!data.startsAt) return true;
      const inicio = new Date(data.startsAt);
      return inicio > new Date();
    },
    {
      message: 'La fecha de inicio no puede ser en el pasado',
      path: ['startsAt'],
    }
  );

type ReservationFormValues = z.infer<typeof reservationSchema>;

export default function CreateReservationForm({
  onSuccess,
  preselectedSpaceId,
}: CreateReservationFormProps) {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    const fetchSpaces = async () => {
      try {
        const data = await apiClient.getSpaces();
        setSpaces(data);
        if (preselectedSpaceId) {
          form.setValue('spaceId', preselectedSpaceId);
        }
      } catch (err: any) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSpaces();
  }, [preselectedSpaceId, form]);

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

      setTimeout(() => {
        setSuccess(false);
        onSuccess?.();
      }, 1500);
    } catch (err: any) {
      setError(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className="space-y-6"
      >
        <ErrorAlert error={error} onDismiss={() => setError(null)} />

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg">
            ¡Reserva creada exitosamente!
          </div>
        )}

        <FormField
          control={form.control}
          name="spaceId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Espacio *</FormLabel>
              <Select
                disabled={!!preselectedSpaceId || submitting}
                onValueChange={field.onChange}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona un espacio" />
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
                  placeholder="cliente@ejemplo.com"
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
                <FormLabel>Fecha y Hora de Inicio *</FormLabel>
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
                <FormLabel>Fecha y Hora de Fin *</FormLabel>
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
          {submitting ? 'Creando reserva...' : 'Crear Reserva'}
        </Button>
      </form>
    </Form>
  );
}

