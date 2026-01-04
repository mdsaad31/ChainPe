'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { Service, Subscription, Transaction, TokenType, SubscriptionStatus } from '@/types';

// Demo wallet address
export const DEMO_WALLET_ADDRESS = 'DemoWallet7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';

// Helper functions for dates
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

// Generate unique IDs
const generateId = () => `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
const generateTxSignature = () => {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};
const generatePubkey = () => {
  const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < 44; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Initial Services (these are static)
export const SERVICES: Service[] = [
  {
    id: 'netflix',
    name: 'Netflix',
    category: 'streaming',
    logoUrl: '/logos/netflix.svg',
    description: 'Watch unlimited movies, TV shows, and more. Enjoy on your TV, laptop, phone, or tablet.',
    website: 'https://netflix.com',
    supportedTokens: ['USDC', 'SOL', 'USDT'],
    walletAddress: 'NfLx1111111111111111111111111111111111111111',
    plans: [
      { id: 'netflix-basic', name: 'Basic', price: 6.99, token: 'USDC', billingInterval: 'monthly', features: ['720p quality', '1 device', 'Ad-supported'] },
      { id: 'netflix-standard', name: 'Standard', price: 15.49, token: 'USDC', billingInterval: 'monthly', features: ['1080p quality', '2 devices', 'No ads', 'Downloads'] },
      { id: 'netflix-premium', name: 'Premium', price: 22.99, token: 'USDC', billingInterval: 'monthly', features: ['4K + HDR', '4 devices', 'No ads', 'Downloads', 'Spatial audio'] },
    ],
  },
  {
    id: 'spotify',
    name: 'Spotify',
    category: 'streaming',
    logoUrl: '/logos/spotify.svg',
    description: 'Listen to millions of songs, podcasts, and audiobooks.',
    website: 'https://spotify.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'SPtY2222222222222222222222222222222222222222',
    plans: [
      { id: 'spotify-individual', name: 'Individual', price: 10.99, token: 'USDC', billingInterval: 'monthly', features: ['Ad-free music', 'Offline listening', 'High quality audio'] },
      { id: 'spotify-duo', name: 'Duo', price: 14.99, token: 'USDC', billingInterval: 'monthly', features: ['2 Premium accounts', 'Duo Mix playlist', 'Ad-free music'] },
    ],
  },
  {
    id: 'github',
    name: 'GitHub',
    category: 'development',
    logoUrl: '/logos/github.svg',
    description: 'The world\'s leading software development platform.',
    website: 'https://github.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'GHub3333333333333333333333333333333333333333',
    plans: [
      { id: 'github-pro', name: 'Pro', price: 4, token: 'USDC', billingInterval: 'monthly', features: ['Unlimited repos', 'Advanced tools', '3,000 CI/CD minutes'] },
      { id: 'github-team', name: 'Team', price: 4, token: 'USDC', billingInterval: 'monthly', features: ['Everything in Pro', 'Team features', '3,000 CI/CD minutes/user'] },
    ],
  },
  {
    id: 'figma',
    name: 'Figma',
    category: 'productivity',
    logoUrl: '/logos/figma.svg',
    description: 'Design, prototype, and collaborate all in one place.',
    website: 'https://figma.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'FgMa4444444444444444444444444444444444444444',
    plans: [
      { id: 'figma-professional', name: 'Professional', price: 15, token: 'USDC', billingInterval: 'monthly', features: ['Unlimited projects', 'Version history', 'Dev mode'] },
      { id: 'figma-organization', name: 'Organization', price: 45, token: 'USDC', billingInterval: 'monthly', features: ['Everything in Pro', 'Org-wide libraries', 'Analytics'] },
    ],
  },
  {
    id: 'notion',
    name: 'Notion',
    category: 'productivity',
    logoUrl: '/logos/notion.svg',
    description: 'All-in-one workspace for notes, docs, and project management.',
    website: 'https://notion.so',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'NtNn5555555555555555555555555555555555555555',
    plans: [
      { id: 'notion-plus', name: 'Plus', price: 10, token: 'USDC', billingInterval: 'monthly', features: ['Unlimited blocks', 'Unlimited file uploads', '30-day history'] },
      { id: 'notion-business', name: 'Business', price: 18, token: 'USDC', billingInterval: 'monthly', features: ['Everything in Plus', 'SAML SSO', '90-day history'] },
    ],
  },
  {
    id: 'vercel',
    name: 'Vercel',
    category: 'development',
    logoUrl: '/logos/vercel.svg',
    description: 'Develop. Preview. Ship. The platform for frontend developers.',
    website: 'https://vercel.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'VrCl6666666666666666666666666666666666666666',
    plans: [
      { id: 'vercel-pro', name: 'Pro', price: 20, token: 'USDC', billingInterval: 'monthly', features: ['Unlimited bandwidth', 'Advanced analytics', 'Password protection'] },
    ],
  },
  {
    id: 'openai',
    name: 'OpenAI API',
    category: 'development',
    logoUrl: '/logos/openai.svg',
    description: 'Access GPT-4, DALL-E, and other powerful AI models.',
    website: 'https://openai.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'OpAi7777777777777777777777777777777777777777',
    plans: [
      { id: 'openai-plus', name: 'ChatGPT Plus', price: 20, token: 'USDC', billingInterval: 'monthly', features: ['GPT-4 access', 'Faster responses', 'Priority access'] },
    ],
  },
  {
    id: 'dropbox',
    name: 'Dropbox',
    category: 'storage',
    logoUrl: '/logos/dropbox.svg',
    description: 'Keep life organized and work moving with cloud storage.',
    website: 'https://dropbox.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'DrBx8888888888888888888888888888888888888888',
    plans: [
      { id: 'dropbox-plus', name: 'Plus', price: 11.99, token: 'USDC', billingInterval: 'monthly', features: ['2 TB storage', '30-day version history', 'Offline access'] },
    ],
  },
  {
    id: 'discord',
    name: 'Discord Nitro',
    category: 'communication',
    logoUrl: '/logos/discord.svg',
    description: 'Level up your chat experience with Nitro.',
    website: 'https://discord.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'DsCd9999999999999999999999999999999999999999',
    plans: [
      { id: 'discord-nitro', name: 'Nitro', price: 9.99, token: 'USDC', billingInterval: 'monthly', features: ['Custom emojis', 'HD video', 'Server boosts', '500MB uploads'] },
      { id: 'discord-basic', name: 'Nitro Basic', price: 2.99, token: 'USDC', billingInterval: 'monthly', features: ['Custom emojis', '50MB uploads', 'Custom profile'] },
    ],
  },
  {
    id: 'canva',
    name: 'Canva Pro',
    category: 'productivity',
    logoUrl: '/logos/canva.svg',
    description: 'Design anything, publish anywhere.',
    website: 'https://canva.com',
    supportedTokens: ['USDC', 'SOL'],
    walletAddress: 'Cnva1010101010101010101010101010101010101010',
    plans: [
      { id: 'canva-pro', name: 'Pro', price: 12.99, token: 'USDC', billingInterval: 'monthly', features: ['100M+ templates', 'Brand Kit', 'Magic Resize', 'Background Remover'] },
    ],
  },
];

// Initial demo data
const createInitialDemoSubscriptions = (): Subscription[] => [
  { id: 'sub_001', subscriptionPubkey: '7f2aB3c4D5e6F7g8H9i0J1k2L3m4N5o6P7q8R9s0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', planId: 'netflix-standard', paymentAmount: 15.49, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(3), status: 'active', escrowBalance: 46.47, totalPayments: 5, createdAt: daysAgo(150) },
  { id: 'sub_002', subscriptionPubkey: 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8S9t0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', planId: 'spotify-individual', paymentAmount: 10.99, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(15), status: 'active', escrowBalance: 32.97, totalPayments: 12, createdAt: daysAgo(365) },
  { id: 'sub_003', subscriptionPubkey: 'Z9y8X7w6V5u4T3s2R1q0P9o8N7m6L5k4J3i2H1g0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'github', planId: 'github-pro', paymentAmount: 4, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(22), status: 'active', escrowBalance: 48, totalPayments: 24, createdAt: daysAgo(730) },
  { id: 'sub_004', subscriptionPubkey: 'F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0u1V2w3X4y5', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'figma', planId: 'figma-professional', paymentAmount: 15, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(7), status: 'active', escrowBalance: 45, totalPayments: 8, createdAt: daysAgo(240) },
  { id: 'sub_005', subscriptionPubkey: 'Q1w2E3r4T5y6U7i8O9p0A1s2D3f4G5h6J7k8L9z0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'vercel', planId: 'vercel-pro', paymentAmount: 20, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(12), status: 'active', escrowBalance: 60, totalPayments: 6, createdAt: daysAgo(180) },
  { id: 'sub_006', subscriptionPubkey: 'M5n6B7v8C9x0Z1a2S3d4F5g6H7j8K9l0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'openai', planId: 'openai-plus', paymentAmount: 20, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(18), status: 'active', escrowBalance: 40, totalPayments: 4, createdAt: daysAgo(120) },
  { id: 'sub_007', subscriptionPubkey: 'P0o9I8u7Y6t5R4e3W2q1A0z9X8c7V6b5', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'notion', planId: 'notion-plus', paymentAmount: 10, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(25), status: 'paused', escrowBalance: 20, totalPayments: 3, createdAt: daysAgo(90) },
];

const createInitialDemoTransactions = (): Transaction[] => [
  { id: 'tx_001', txSignature: '5wHu1qwLmPh7rEvZrMpQzV9NL5FGPqjwJG6VqJqfbcNu3Kz3y8nX', subscriptionId: 'sub_001', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', amount: 15.49, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(27), blockNumber: 234567890, description: 'Netflix Standard - Monthly subscription' },
  { id: 'tx_001b', txSignature: '2xPr3qsNlOf8rFuYsMoRzU0MK6FHPrkvKH7WsKsgcdOt4Lz4z9oY', subscriptionId: 'sub_001', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', amount: 46.47, token: 'USDC', type: 'escrow_fund', status: 'success', timestamp: daysAgo(150), blockNumber: 234567800, description: 'Netflix - Escrow funded (3 months)' },
  { id: 'tx_002', txSignature: '4vGt0pwKlOg6qDuYrLoQyU8MK4EOomvIG5UUoIoebYMt2Jy2x7mW', subscriptionId: 'sub_002', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', amount: 10.99, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(15), blockNumber: 234567891, description: 'Spotify Individual - Monthly subscription' },
  { id: 'tx_002b', txSignature: '3uEt1owLkNe5pDtXqLoQxT9LK5DOomvHF5TTnHncbXMs2Jy2x8nV', subscriptionId: 'sub_002', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', amount: 32.97, token: 'USDC', type: 'topup', status: 'success', timestamp: daysAgo(45), blockNumber: 234567850, description: 'Spotify - Escrow top-up (3 months)' },
  { id: 'tx_003', txSignature: '3uFs9ovJkNf5pCtXqKnPxT7LJ3DNnluHF4TTnHndaXLs1Ix1w6lV', subscriptionId: 'sub_003', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'github', amount: 4, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(8), blockNumber: 234567892, description: 'GitHub Pro - Monthly subscription' },
  { id: 'tx_004', txSignature: '2tEr8nuIjMe4oBsWpJmOwS6KI2CMmktGE3SSbGkc9WKr0Hw0v5kU', subscriptionId: 'sub_004', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'figma', amount: 45, token: 'USDC', type: 'escrow_fund', status: 'success', timestamp: daysAgo(5), blockNumber: 234567893, description: 'Figma Professional - Escrow funded (3 months)' },
  { id: 'tx_004b', txSignature: '1sEq7muHiLd4nBrVoIlNvR6JH2BMljsFC3SSaGkc0VJq9Hv9u5jS', subscriptionId: 'sub_004', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'figma', amount: 15, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(30), blockNumber: 234567870, description: 'Figma Professional - Monthly subscription' },
  { id: 'tx_005', txSignature: '1sDq7mtHiLd3nArVoIlNvR5JH1BLljsFC2RRaFjb8VJq9Gv9u4jT', subscriptionId: 'sub_005', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'vercel', amount: 20, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(2), blockNumber: 234567894, description: 'Vercel Pro - Monthly subscription' },
  { id: 'tx_006', txSignature: '6yJu2rxMjPg8sGuZtNqSaX2OM7GIQskxLI8XuLsfdCP6tMz4y0pZ', subscriptionId: 'sub_006', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'openai', amount: 20, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(12), blockNumber: 234567895, description: 'ChatGPT Plus - Monthly subscription' },
  { id: 'tx_007', txSignature: '7zKv3syNkQh9tHvAuOrTbY3PN8HJRtlyMJ9YvMtgeDQ7uNa5z1qA', subscriptionId: 'sub_006', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'openai', amount: 40, token: 'USDC', type: 'escrow_fund', status: 'success', timestamp: daysAgo(120), blockNumber: 234567800, description: 'OpenAI - Escrow funded (2 months)' },
  { id: 'tx_010', txSignature: '0cNy6vBQnTk2wKyDxRuWeB6SQ1KMUwoboM2ByPwjhGT0xQd8c4tD', subscriptionId: 'sub_001', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', amount: 46.47, token: 'USDC', type: 'creation', status: 'success', timestamp: daysAgo(150), blockNumber: 234567750, description: 'Netflix Standard - Subscription created' },
  { id: 'tx_011', txSignature: '1dOz7wCRoUl3xLzEySvXfC7TR2LNVxpcpN3CzQxkhHU1yRe9d5uE', subscriptionId: 'sub_002', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', amount: 10.99, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(45), blockNumber: 234567860, description: 'Spotify Individual - Monthly subscription' },
  { id: 'tx_012', txSignature: '2ePA8xDSpVm4yMaFzTwYgD8US3MOWyqdqO4DaRyliIV2zSf0e6vF', subscriptionId: 'sub_003', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'github', amount: 4, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(38), blockNumber: 234567865, description: 'GitHub Pro - Monthly subscription' },
];

// Store interface
interface DataState {
  // Data
  subscriptions: Subscription[];
  transactions: Transaction[];
  
  // Initialization
  isInitialized: boolean;
  initializeDemo: () => void;
  resetDemo: () => void;
  
  // Subscription actions
  addSubscription: (serviceId: string, planId: string, escrowMonths: number, token: TokenType) => Subscription;
  cancelSubscription: (subscriptionId: string) => void;
  pauseSubscription: (subscriptionId: string) => void;
  resumeSubscription: (subscriptionId: string) => void;
  topUpEscrow: (subscriptionId: string, amount: number) => void;
  
  // Getters
  getSubscriptionById: (id: string) => Subscription | undefined;
  getTransactionsForSubscription: (subscriptionId: string) => Transaction[];
  getActiveSubscriptions: () => Subscription[];
  getStats: () => {
    activeSubscriptions: number;
    monthlySpending: number;
    totalEscrow: number;
    nextPaymentDate: Date | null;
    nextPaymentAmount: number | null;
    nextPaymentService: string | null;
  };
}

// Reviver function for dates in JSON
const dateReviver = (key: string, value: any) => {
  if (typeof value === 'string') {
    // Check if it looks like a date string
    const dateRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/;
    if (dateRegex.test(value)) {
      return new Date(value);
    }
  }
  return value;
};

export const useDataStore = create<DataState>()(
  persist(
    (set, get) => ({
      subscriptions: [],
      transactions: [],
      isInitialized: false,
      
      initializeDemo: () => {
        const state = get();
        if (!state.isInitialized) {
          set({
            subscriptions: createInitialDemoSubscriptions(),
            transactions: createInitialDemoTransactions(),
            isInitialized: true,
          });
        }
      },
      
      resetDemo: () => {
        set({
          subscriptions: createInitialDemoSubscriptions(),
          transactions: createInitialDemoTransactions(),
          isInitialized: true,
        });
      },
      
      addSubscription: (serviceId: string, planId: string, escrowMonths: number, token: TokenType) => {
        const service = SERVICES.find(s => s.id === serviceId);
        const plan = service?.plans.find(p => p.id === planId);
        
        if (!service || !plan) {
          throw new Error('Service or plan not found');
        }
        
        const escrowAmount = plan.price * escrowMonths;
        const subscriptionId = `sub_${generateId()}`;
        const newSubscription: Subscription = {
          id: subscriptionId,
          subscriptionPubkey: generatePubkey(),
          walletAddress: DEMO_WALLET_ADDRESS,
          serviceId,
          planId,
          paymentAmount: plan.price,
          token,
          billingInterval: plan.billingInterval,
          nextPaymentDate: daysFromNow(30),
          status: 'active',
          escrowBalance: escrowAmount,
          totalPayments: 0,
          createdAt: new Date(),
        };
        
        // Create transaction for subscription creation
        const creationTx: Transaction = {
          id: `tx_${generateId()}`,
          txSignature: generateTxSignature(),
          subscriptionId,
          walletAddress: DEMO_WALLET_ADDRESS,
          serviceId,
          amount: escrowAmount,
          token,
          type: 'creation',
          status: 'success',
          timestamp: new Date(),
          blockNumber: Math.floor(Math.random() * 1000000) + 234000000,
          description: `${service.name} ${plan.name} - Subscription created`,
        };
        
        // Create escrow funding transaction
        const escrowTx: Transaction = {
          id: `tx_${generateId()}`,
          txSignature: generateTxSignature(),
          subscriptionId,
          walletAddress: DEMO_WALLET_ADDRESS,
          serviceId,
          amount: escrowAmount,
          token,
          type: 'escrow_fund',
          status: 'success',
          timestamp: new Date(),
          blockNumber: Math.floor(Math.random() * 1000000) + 234000000,
          description: `${service.name} - Escrow funded (${escrowMonths} months)`,
        };
        
        set(state => ({
          subscriptions: [...state.subscriptions, newSubscription],
          transactions: [escrowTx, creationTx, ...state.transactions],
        }));
        
        return newSubscription;
      },
      
      cancelSubscription: (subscriptionId: string) => {
        const state = get();
        const subscription = state.subscriptions.find(s => s.id === subscriptionId);
        
        if (!subscription) return;
        
        const service = SERVICES.find(s => s.id === subscription.serviceId);
        const refundAmount = subscription.escrowBalance;
        
        // Create cancellation transaction
        const cancelTx: Transaction = {
          id: `tx_${generateId()}`,
          txSignature: generateTxSignature(),
          subscriptionId,
          walletAddress: DEMO_WALLET_ADDRESS,
          serviceId: subscription.serviceId,
          amount: 0,
          token: subscription.token,
          type: 'cancellation',
          status: 'success',
          timestamp: new Date(),
          blockNumber: Math.floor(Math.random() * 1000000) + 234000000,
          description: `${service?.name || 'Service'} - Subscription cancelled`,
        };
        
        // Create refund transaction if there's escrow balance
        const transactions: Transaction[] = [cancelTx];
        if (refundAmount > 0) {
          const refundTx: Transaction = {
            id: `tx_${generateId()}`,
            txSignature: generateTxSignature(),
            subscriptionId,
            walletAddress: DEMO_WALLET_ADDRESS,
            serviceId: subscription.serviceId,
            amount: refundAmount,
            token: subscription.token,
            type: 'refund',
            status: 'success',
            timestamp: new Date(),
            blockNumber: Math.floor(Math.random() * 1000000) + 234000000,
            description: `${service?.name || 'Service'} - Escrow refund on cancellation`,
          };
          transactions.unshift(refundTx);
        }
        
        set(state => ({
          subscriptions: state.subscriptions.map(s =>
            s.id === subscriptionId
              ? { ...s, status: 'cancelled' as SubscriptionStatus, escrowBalance: 0, cancelledAt: new Date() }
              : s
          ),
          transactions: [...transactions, ...state.transactions],
        }));
      },
      
      pauseSubscription: (subscriptionId: string) => {
        set(state => ({
          subscriptions: state.subscriptions.map(s =>
            s.id === subscriptionId ? { ...s, status: 'paused' as SubscriptionStatus } : s
          ),
        }));
      },
      
      resumeSubscription: (subscriptionId: string) => {
        set(state => ({
          subscriptions: state.subscriptions.map(s =>
            s.id === subscriptionId ? { ...s, status: 'active' as SubscriptionStatus } : s
          ),
        }));
      },
      
      topUpEscrow: (subscriptionId: string, amount: number) => {
        const state = get();
        const subscription = state.subscriptions.find(s => s.id === subscriptionId);
        
        if (!subscription) return;
        
        const service = SERVICES.find(s => s.id === subscription.serviceId);
        
        const topUpTx: Transaction = {
          id: `tx_${generateId()}`,
          txSignature: generateTxSignature(),
          subscriptionId,
          walletAddress: DEMO_WALLET_ADDRESS,
          serviceId: subscription.serviceId,
          amount,
          token: subscription.token,
          type: 'topup',
          status: 'success',
          timestamp: new Date(),
          blockNumber: Math.floor(Math.random() * 1000000) + 234000000,
          description: `${service?.name || 'Service'} - Escrow top-up`,
        };
        
        set(state => ({
          subscriptions: state.subscriptions.map(s =>
            s.id === subscriptionId
              ? { ...s, escrowBalance: s.escrowBalance + amount }
              : s
          ),
          transactions: [topUpTx, ...state.transactions],
        }));
      },
      
      getSubscriptionById: (id: string) => {
        return get().subscriptions.find(s => s.id === id);
      },
      
      getTransactionsForSubscription: (subscriptionId: string) => {
        return get().transactions.filter(tx => tx.subscriptionId === subscriptionId);
      },
      
      getActiveSubscriptions: () => {
        return get().subscriptions.filter(s => s.status === 'active');
      },
      
      getStats: () => {
        const state = get();
        const activeSubscriptions = state.subscriptions.filter(s => s.status === 'active');
        const totalMonthly = activeSubscriptions.reduce((acc, sub) => acc + sub.paymentAmount, 0);
        const totalEscrow = activeSubscriptions.reduce((acc, sub) => acc + sub.escrowBalance, 0);
        
        const nextPayment = activeSubscriptions.reduce((closest, sub) => {
          if (!closest) return sub;
          return new Date(sub.nextPaymentDate) < new Date(closest.nextPaymentDate) ? sub : closest;
        }, null as Subscription | null);
        
        const nextService = nextPayment ? SERVICES.find(s => s.id === nextPayment.serviceId) : null;
        
        return {
          activeSubscriptions: activeSubscriptions.length,
          monthlySpending: totalMonthly,
          totalEscrow,
          nextPaymentDate: nextPayment?.nextPaymentDate || null,
          nextPaymentAmount: nextPayment?.paymentAmount || null,
          nextPaymentService: nextService?.name || null,
        };
      },
    }),
    {
      name: 'chainpe-demo-data',
      storage: createJSONStorage(() => localStorage, {
        reviver: dateReviver,
      }),
      partialize: (state) => ({
        subscriptions: state.subscriptions,
        transactions: state.transactions,
        isInitialized: state.isInitialized,
      }),
    }
  )
);

// Service categories
export const SERVICE_CATEGORIES = [
  { id: 'all', name: 'All Services', icon: 'grid' },
  { id: 'streaming', name: 'Streaming', icon: 'play' },
  { id: 'productivity', name: 'Productivity', icon: 'briefcase' },
  { id: 'development', name: 'Development', icon: 'code' },
  { id: 'storage', name: 'Storage', icon: 'hard-drive' },
  { id: 'gaming', name: 'Gaming', icon: 'gamepad-2' },
  { id: 'education', name: 'Education', icon: 'graduation-cap' },
  { id: 'communication', name: 'Communication', icon: 'message-circle' },
] as const;

// Token prices
export const TOKEN_PRICES: Record<TokenType, number> = { SOL: 175.50, USDC: 1.0, USDT: 1.0 };

// Helper to get service by ID
export const getServiceById = (id: string) => SERVICES.find(s => s.id === id);
