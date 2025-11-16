import * as React from 'react';
import {
  FieldValues,
  FormProvider,
  UseFormReturn,
  Controller,
} from 'react-hook-form';

export interface FormProps<TFieldValues extends FieldValues>
  extends React.HTMLAttributes<HTMLFormElement> {
  children: React.ReactNode;
}

export function Form<TFieldValues extends FieldValues>({
  children,
  ...props
}: FormProps<TFieldValues> & { form: UseFormReturn<TFieldValues> }) {
  const { form, ...rest } = props as any;
  return (
    <FormProvider {...form}>
      <form {...rest}>{children}</form>
    </FormProvider>
  );
}

export interface FormFieldProps {
  name: string;
  control: UseFormReturn['control'];
  render: (field: any) => React.ReactNode;
}

export function FormField({ name, control, render }: FormFieldProps) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) =>
        render({
          field,
          fieldState,
        })
      }
    />
  );
}

export const FormItem = ({ children }: { children: React.ReactNode }) => (
  <div className="space-y-1">{children}</div>
);

export const FormLabel = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <label className="block text-sm font-medium text-gray-700">
    {children}
  </label>
);

export const FormControl = ({ children }: { children: React.ReactNode }) => (
  <div>{children}</div>
);

export const FormMessage = ({ children }: { children?: React.ReactNode }) =>
  children ? (
    <p className="text-xs text-red-600 mt-1">{children}</p>
  ) : null;


