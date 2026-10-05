"use client"

import * as React from "react"
import { ThemeProvider as NextThemesProvider } from "next-themes"
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/components/request'
import { generatePalette, generateAccentPalette } from '../lib/colorGenerator'
import { Modules } from '../types/config'
import { useConfigStore } from '@/store/config'
import { useShallow } from 'zustand/react/shallow'

const DEFAULT_COLOR = '#00796B'

function ThemeInitializer({ children }: { children: React.ReactNode }) {
  const { setConfig } = useConfigStore(useShallow(state => ({ setConfig: state.setConfig })))
  const { data: config } = useQuery<Modules>({
    queryKey: ['modules'],
    queryFn: async () => {
      const res = await api.get('/config')
      return res.data
    },
    staleTime: 1000 * 60 * 10,
  })

  const primaryColor = config?.theme || DEFAULT_COLOR

  useEffect(() => {
    const root = document.documentElement
    const palette = generatePalette(primaryColor)
    Object.entries(palette).forEach(([shade, value]) => {
      root.style.setProperty(`--color-brand-${shade}`, value)
    })
    Object.entries(generateAccentPalette(primaryColor)).forEach(([shade, value]) => {
      root.style.setProperty(`--color-brand2-${shade}`, value)
    })
    if (config) setConfig(config)
  }, [primaryColor, config])

  return <>{children}</>
}

export function Provider({
  children,
  ...props
}: React.ComponentProps<typeof NextThemesProvider>) {
  const [queryClient] = React.useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <NextThemesProvider {...props}>
        <ThemeInitializer>
          {children}
        </ThemeInitializer>
      </NextThemesProvider>
    </QueryClientProvider>
  )
}