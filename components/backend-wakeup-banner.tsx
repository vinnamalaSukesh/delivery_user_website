'use client';

import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import api from './request';

export default function BackendWakeupBanner() {
  const { isSuccess } = useQuery({
    queryKey: ['backend-health-check'],
    queryFn: () => api.get('/'),
    refetchInterval: (query) => (query.state.data ? false : 5000),
    refetchIntervalInBackground: true,
    retry: false,
  });

  if (isSuccess) return null;

  return (
    <div className="w-full bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-900/40 px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 text-center text-sm font-semibold text-amber-800 dark:text-amber-300">
        <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
        <span>
          This app is hosted on a free-tier server that goes inactive when idle.
          Please wait a few seconds while it wakes up — it may take a bit longer
          if traffic is high right now.
        </span>
      </div>
    </div>
  );
}
