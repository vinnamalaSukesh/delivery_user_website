'use client';

import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/components/request'; 
import { generatePalette } from '../lib/colorGenerator';
import { Modules } from '../types/config'
import { useConfigStore } from '@/store/config';

const DEFAULT_COLOR = '#00796B';

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const {setConfig} = useConfigStore();
  const { data: config } = useQuery<Modules>({
    queryKey: ['modules'], 
    queryFn: async () => (await api.get('/config').then(res => res.data)),
    staleTime: 1000 * 60 * 10,
    gcTime: 1000 * 60 * 15, // 15 minutes
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

  const primaryColor = config?.theme || DEFAULT_COLOR;

  useEffect(() => {
    const root = document.documentElement;
    const palette = generatePalette(primaryColor);
    Object.entries(palette).forEach(([shade, value]) => {
      root.style.setProperty(`--color-brand-${shade}`, value);
    });
    setConfig(config!);
  }, [primaryColor, config]);

  return <>{children}</>;
}