import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Subscription, Service, Transaction, SubscriptionStatus } from '@/types';

interface SubscriptionStore {
  subscriptions: Subscription[];
  isLoading: boolean;
  error: string | null;
  
  // Actions
  setSubscriptions: (subscriptions: Subscription[]) => void;
  addSubscription: (subscription: Subscription) => void;
  updateSubscription: (id: string, updates: Partial<Subscription>) => void;
  removeSubscription: (id: string) => void;
  cancelSubscription: (id: string) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  
  // Computed
  getActiveSubscriptions: () => Subscription[];
  getSubscriptionById: (id: string) => Subscription | undefined;
  getTotalMonthlySpending: () => number;
  getNextPayment: () => Subscription | undefined;
}

export const useSubscriptionStore = create<SubscriptionStore>()(
  persist(
    (set, get) => ({
      subscriptions: [],
      isLoading: false,
      error: null,

      setSubscriptions: (subscriptions) => set({ subscriptions }),

      addSubscription: (subscription) =>
        set((state) => ({
          subscriptions: [...state.subscriptions, subscription],
        })),

      updateSubscription: (id, updates) =>
        set((state) => ({
          subscriptions: state.subscriptions.map((sub) =>
            sub.id === id ? { ...sub, ...updates } : sub
          ),
        })),

      removeSubscription: (id) =>
        set((state) => ({
          subscriptions: state.subscriptions.filter((sub) => sub.id !== id),
        })),

      cancelSubscription: (id) =>
        set((state) => ({
          subscriptions: state.subscriptions.map((sub) =>
            sub.id === id
              ? { ...sub, status: 'cancelled' as SubscriptionStatus, cancelledAt: new Date() }
              : sub
          ),
        })),

      setLoading: (loading) => set({ isLoading: loading }),

      setError: (error) => set({ error }),

      getActiveSubscriptions: () =>
        get().subscriptions.filter((sub) => sub.status === 'active'),

      getSubscriptionById: (id) =>
        get().subscriptions.find((sub) => sub.id === id),

      getTotalMonthlySpending: () => {
        const active = get().getActiveSubscriptions();
        return active.reduce((total, sub) => {
          // Normalize to monthly amount
          const monthlyAmount =
            sub.billingInterval === 'weekly'
              ? sub.paymentAmount * 4
              : sub.paymentAmount;
          return total + monthlyAmount;
        }, 0);
      },

      getNextPayment: () => {
        const active = get().getActiveSubscriptions();
        if (active.length === 0) return undefined;

        return active.reduce((next, current) => {
          if (!next) return current;
          return new Date(current.nextPaymentDate) < new Date(next.nextPaymentDate)
            ? current
            : next;
        });
      },
    }),
    {
      name: 'chainpe-subscriptions',
    }
  )
);
