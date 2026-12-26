import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '../../../lib/utils';
import { ArrowDown, ArrowUp } from 'lucide-react';

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: {
      variant: {
        income:
          'border-transparent bg-emerald-500/20 text-primary text-xs font-light focus-visible:ring-emerald-500/20 dark:bg-emerald-500/60 dark:focus-visible:ring-emerald-500/40 [a&]:hover:bg-emerald-500/90',
        expense:
          'border-transparent bg-destructive/20 text-primary text-xs font-light focus-visible:ring-destructive/20 dark:bg-destructive/60 dark:focus-visible:ring-destructive/40 [a&]:hover:bg-destructive/90',
      },
    },
    defaultVariants: {
      variant: 'expense',
    },
  },
);

function TypeBadge({
  className,
  variant,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span';

  return (
    <Comp data-slot="type-badge" className={cn(badgeVariants({ variant }), className)} {...props}>
      {variant === 'income' ? (
        <ArrowUp className="text-emerald-500" />
      ) : (
        <ArrowDown className="text-destructive" />
      )}
      {props?.children}
    </Comp>
  );
}

export { TypeBadge, badgeVariants };
