'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'bg-gradient-to-r from-surface via-surface-elevated to-surface bg-[length:200%_100%] animate-shimmer rounded',
        className
      )}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="bg-surface border border-border rounded-[12px] p-6">
      <div className="flex items-start gap-4">
        <Skeleton className="h-12 w-12 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-20" />
        </div>
      </div>
      <div className="mt-6 space-y-3">
        <Skeleton className="h-8 w-24" />
        <Skeleton className="h-4 w-36" />
      </div>
      <div className="mt-4 flex gap-2">
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-9 w-16" />
      </div>
    </div>
  );
}

export function SkeletonTableRow() {
  return (
    <tr className="border-b border-border">
      <td className="py-4 px-4">
        <Skeleton className="h-4 w-24" />
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-8 rounded-lg" />
          <Skeleton className="h-4 w-20" />
        </div>
      </td>
      <td className="py-4 px-4">
        <Skeleton className="h-4 w-16" />
      </td>
      <td className="py-4 px-4">
        <Skeleton className="h-6 w-16 rounded-full" />
      </td>
      <td className="py-4 px-4">
        <Skeleton className="h-4 w-20" />
      </td>
      <td className="py-4 px-4">
        <Skeleton className="h-8 w-16" />
      </td>
    </tr>
  );
}

export function SkeletonStat() {
  return (
    <div className="bg-surface-elevated rounded-[12px] p-6 border border-border">
      <Skeleton className="h-4 w-24 mb-3" />
      <Skeleton className="h-8 w-20" />
    </div>
  );
}
