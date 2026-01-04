import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DemoStore {
  isDemoMode: boolean;
  demoWalletAddress: string;
  
  // Actions
  enableDemoMode: () => void;
  disableDemoMode: () => void;
  toggleDemoMode: () => void;
}

export const DEMO_WALLET_ADDRESS = 'DemoWallet7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';

export const useDemoStore = create<DemoStore>()(
  persist(
    (set, get) => ({
      isDemoMode: false,
      demoWalletAddress: DEMO_WALLET_ADDRESS,

      enableDemoMode: () => set({ isDemoMode: true }),
      disableDemoMode: () => set({ isDemoMode: false }),
      toggleDemoMode: () => set((state) => ({ isDemoMode: !state.isDemoMode })),
    }),
    {
      name: 'chainpe-demo-mode',
    }
  )
);
