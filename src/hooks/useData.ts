'use client';

import { useEffect, useState, useCallback } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { useDemoStore } from '@/stores/demoStore';
import { useDataStore, SERVICES, getServiceById, DEMO_WALLET_ADDRESS } from '@/stores/dataStore';
import { subscriptionApi, transactionApi, getWalletStats } from '@/lib/appwriteService';
import { Subscription, Transaction, TokenType, Service } from '@/types';

// Hook for services (static data)
export function useServices() {
  return {
    services: SERVICES,
    getServiceById,
    isLoading: false,
  };
}

// Hook for subscriptions
export function useSubscriptions() {
  const { publicKey } = useWallet();
  const { isDemoMode } = useDemoStore();
  const dataStore = useDataStore();
  
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const walletAddress = isDemoMode ? DEMO_WALLET_ADDRESS : publicKey?.toBase58() || '';

  // Load subscriptions
  const loadSubscriptions = useCallback(async () => {
    if (!walletAddress) {
      setSubscriptions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (isDemoMode) {
        // Initialize demo data if needed
        if (!dataStore.isInitialized) {
          dataStore.initializeDemo();
        }
        // Add service data to subscriptions
        const subs = dataStore.subscriptions.map(sub => ({
          ...sub,
          service: getServiceById(sub.serviceId),
        }));
        setSubscriptions(subs);
      } else {
        // Load from Appwrite
        const subs = await subscriptionApi.getByWallet(walletAddress);
        // Add service data
        const subsWithService = subs.map(sub => ({
          ...sub,
          service: getServiceById(sub.serviceId),
        }));
        setSubscriptions(subsWithService);
      }
    } catch (err) {
      setError('Failed to load subscriptions');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [walletAddress, isDemoMode, dataStore]);

  useEffect(() => {
    loadSubscriptions();
  }, [loadSubscriptions]);

  // Re-sync when dataStore changes in demo mode
  useEffect(() => {
    if (isDemoMode) {
      const subs = dataStore.subscriptions.map(sub => ({
        ...sub,
        service: getServiceById(sub.serviceId),
      }));
      setSubscriptions(subs);
    }
  }, [isDemoMode, dataStore.subscriptions]);

  // Actions
  const addSubscription = useCallback(async (
    serviceId: string,
    planId: string,
    escrowMonths: number,
    token: TokenType
  ) => {
    if (isDemoMode) {
      const newSub = dataStore.addSubscription(serviceId, planId, escrowMonths, token);
      return { ...newSub, service: getServiceById(serviceId) };
    } else {
      const newSub = await subscriptionApi.create(walletAddress, serviceId, planId, escrowMonths, token);
      if (newSub) {
        await loadSubscriptions();
        return { ...newSub, service: getServiceById(serviceId) };
      }
      return null;
    }
  }, [isDemoMode, walletAddress, dataStore, loadSubscriptions]);

  const cancelSubscription = useCallback(async (subscriptionId: string) => {
    if (isDemoMode) {
      dataStore.cancelSubscription(subscriptionId);
    } else {
      await subscriptionApi.cancel(subscriptionId);
      await loadSubscriptions();
    }
  }, [isDemoMode, dataStore, loadSubscriptions]);

  const pauseSubscription = useCallback(async (subscriptionId: string) => {
    if (isDemoMode) {
      dataStore.pauseSubscription(subscriptionId);
    } else {
      await subscriptionApi.pause(subscriptionId);
      await loadSubscriptions();
    }
  }, [isDemoMode, dataStore, loadSubscriptions]);

  const resumeSubscription = useCallback(async (subscriptionId: string) => {
    if (isDemoMode) {
      dataStore.resumeSubscription(subscriptionId);
    } else {
      await subscriptionApi.resume(subscriptionId);
      await loadSubscriptions();
    }
  }, [isDemoMode, dataStore, loadSubscriptions]);

  const topUpEscrow = useCallback(async (subscriptionId: string, amount: number) => {
    if (isDemoMode) {
      dataStore.topUpEscrow(subscriptionId, amount);
    } else {
      await subscriptionApi.topUp(subscriptionId, amount);
      await loadSubscriptions();
    }
  }, [isDemoMode, dataStore, loadSubscriptions]);

  return {
    subscriptions,
    isLoading,
    error,
    addSubscription,
    cancelSubscription,
    pauseSubscription,
    resumeSubscription,
    topUpEscrow,
    refresh: loadSubscriptions,
  };
}

// Hook for transactions
export function useTransactions() {
  const { publicKey } = useWallet();
  const { isDemoMode } = useDemoStore();
  const dataStore = useDataStore();
  
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const walletAddress = isDemoMode ? DEMO_WALLET_ADDRESS : publicKey?.toBase58() || '';

  const loadTransactions = useCallback(async () => {
    if (!walletAddress) {
      setTransactions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      if (isDemoMode) {
        if (!dataStore.isInitialized) {
          dataStore.initializeDemo();
        }
        // Add service data to transactions
        const txs = dataStore.transactions.map(tx => ({
          ...tx,
          service: getServiceById(tx.serviceId),
        }));
        setTransactions(txs);
      } else {
        const txs = await transactionApi.getByWallet(walletAddress);
        const txsWithService = txs.map(tx => ({
          ...tx,
          service: getServiceById(tx.serviceId),
        }));
        setTransactions(txsWithService);
      }
    } catch (err) {
      setError('Failed to load transactions');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [walletAddress, isDemoMode, dataStore]);

  useEffect(() => {
    loadTransactions();
  }, [loadTransactions]);

  // Re-sync when dataStore changes in demo mode
  useEffect(() => {
    if (isDemoMode) {
      const txs = dataStore.transactions.map(tx => ({
        ...tx,
        service: getServiceById(tx.serviceId),
      }));
      setTransactions(txs);
    }
  }, [isDemoMode, dataStore.transactions]);

  return {
    transactions,
    isLoading,
    error,
    refresh: loadTransactions,
  };
}

// Hook for dashboard stats
export function useStats() {
  const { publicKey } = useWallet();
  const { isDemoMode } = useDemoStore();
  const dataStore = useDataStore();
  
  const [stats, setStats] = useState<{
    activeSubscriptions: number;
    monthlySpending: number;
    totalEscrow: number;
    nextPaymentDate: Date | null;
    nextPaymentAmount: number | null;
    nextPaymentService: string | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const walletAddress = isDemoMode ? DEMO_WALLET_ADDRESS : publicKey?.toBase58() || '';

  const loadStats = useCallback(async () => {
    if (!walletAddress) {
      setStats(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);

    try {
      if (isDemoMode) {
        if (!dataStore.isInitialized) {
          dataStore.initializeDemo();
        }
        setStats(dataStore.getStats());
      } else {
        const walletStats = await getWalletStats(walletAddress);
        setStats(walletStats);
      }
    } catch (err) {
      console.error('Failed to load stats:', err);
    } finally {
      setIsLoading(false);
    }
  }, [walletAddress, isDemoMode, dataStore]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Re-sync when dataStore changes in demo mode
  useEffect(() => {
    if (isDemoMode && dataStore.isInitialized) {
      setStats(dataStore.getStats());
    }
  }, [isDemoMode, dataStore.subscriptions, dataStore.isInitialized]);

  return {
    stats,
    isLoading,
    refresh: loadStats,
  };
}

// Hook for single subscription
export function useSubscription(subscriptionId: string) {
  const { isDemoMode } = useDemoStore();
  const dataStore = useDataStore();
  
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadSubscription = async () => {
      setIsLoading(true);

      try {
        if (isDemoMode) {
          const sub = dataStore.getSubscriptionById(subscriptionId);
          if (sub) {
            setSubscription({ ...sub, service: getServiceById(sub.serviceId) });
          }
        } else {
          const sub = await subscriptionApi.getById(subscriptionId);
          if (sub) {
            setSubscription({ ...sub, service: getServiceById(sub.serviceId) });
          }
        }
      } catch (err) {
        console.error('Failed to load subscription:', err);
      } finally {
        setIsLoading(false);
      }
    };

    if (subscriptionId) {
      loadSubscription();
    }
  }, [subscriptionId, isDemoMode, dataStore]);

  return { subscription, isLoading };
}
