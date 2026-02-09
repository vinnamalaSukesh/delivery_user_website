import { Modules } from '@/types/config';
import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export interface ConfigState {
    config: Modules | null;
    setConfig: (config: Modules) => void;
}

export const useConfigStore = create<ConfigState>()(
    persist(
        (set) => ({
            config: null,
            setConfig: (config: Modules) => set({ config }),
        }),
        {
            name: 'config-storage',
            storage: createJSONStorage(() => localStorage),
        }
    )
)