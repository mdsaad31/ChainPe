'use client';

import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

const buttonVariants = cva(
  'inline-flex items-center justify-center font-semibold transition-all duration-200 ease-out rounded-[12px] disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background',
  {
    variants: {
      variant: {
        primary:
          'bg-gradient-to-r from-primary to-primary-600 text-background hover:brightness-110 hover:shadow-glow active:scale-[0.98]',
        secondary:
          'bg-surface-elevated text-text-primary border border-border hover:border-primary hover:text-primary',
        outline:
          'bg-transparent border border-primary text-primary hover:bg-primary hover:text-background',
        ghost:
          'bg-transparent text-text-secondary hover:text-text-primary hover:bg-surface-elevated',
        danger:
          'bg-transparent text-error hover:bg-error/10',
        link: 'bg-transparent text-primary underline-offset-4 hover:underline p-0',
      },
      size: {
        sm: 'px-4 py-2 text-small',
        md: 'px-6 py-3 text-body',
        lg: 'px-8 py-4 text-body-lg',
        icon: 'p-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      loading,
      leftIcon,
      rightIcon,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={disabled || loading}
        {...props}
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : leftIcon ? (
          <span className="mr-2">{leftIcon}</span>
        ) : null}
        {children}
        {rightIcon && <span className="ml-2">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';

export { Button, buttonVariants };
