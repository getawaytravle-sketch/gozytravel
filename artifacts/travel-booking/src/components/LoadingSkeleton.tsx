'use client';

import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export function LoadingSkeleton({ type, count = 3 }: { type: 'flight' | 'hotel', count?: number }) {
  return (
    <div className="space-y-4 w-full">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i} className="p-5 w-full flex flex-col md:flex-row gap-6">
          {type === 'hotel' && (
            <Skeleton className="w-full md:w-[280px] h-[200px] rounded-xl flex-shrink-0" />
          )}
          
          <div className="flex-1 flex flex-col justify-between">
            <div className="flex justify-between">
              <div className="space-y-2 w-1/2">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
              <Skeleton className="h-10 w-12 rounded-lg" />
            </div>
            
            <div className="space-y-2 mt-8">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
            </div>

            <div className="flex justify-between items-end mt-6 pt-4 border-t">
              <div className="space-y-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-8 w-24" />
              </div>
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
