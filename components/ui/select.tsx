import * as React from 'react';

export interface SelectProps {
  value?: string;
  disabled?: boolean;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}

export const Select = ({
  value,
  disabled,
  onValueChange,
  children,
}: SelectProps) => {
  const [open, setOpen] = React.useState(false);

  // Very small/select abstraction to keep API similar to shadcn/ui
  return (
    <div className="relative">
      {React.Children.map(children, (child) => {
        if (!React.isValidElement(child)) return child;
        return React.cloneElement(child as any, {
          value,
          disabled,
          open,
          onOpenChange: setOpen,
          onValueChange,
        });
      })}
    </div>
  );
};

export const SelectTrigger = ({
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    type="button"
    className="flex h-10 w-full items-center justify-between rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    {...props}
  >
    {children}
  </button>
);

export const SelectValue = ({ placeholder }: { placeholder?: string }) => (
  <span className="text-sm text-gray-700">
    {placeholder}
  </span>
);

export const SelectContent = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <div className="mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-200 bg-white py-1 shadow-lg">
    {children}
  </div>
);

export const SelectItem = ({
  value,
  children,
}: {
  value: string;
  children: React.ReactNode;
}) => (
  <div
    data-value={value}
    className="cursor-pointer px-3 py-2 text-sm text-gray-700 hover:bg-gray-100"
  >
    {children}
  </div>
);


