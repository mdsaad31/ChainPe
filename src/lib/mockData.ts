import { Service, Subscription, Transaction, TokenType } from '@/types';

// Demo wallet address
export const DEMO_WALLET_ADDRESS = 'DemoWallet7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU';

export const MOCK_SERVICES: Service[] = [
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

const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000);
const daysFromNow = (days: number) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);

export const MOCK_SUBSCRIPTIONS: Subscription[] = [
  { id: 'sub_001', subscriptionPubkey: '7f2aB3c4D5e6F7g8H9i0J1k2L3m4N5o6P7q8R9s0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', service: MOCK_SERVICES.find(s => s.id === 'netflix'), planId: 'netflix-standard', paymentAmount: 15.49, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(3), status: 'active', escrowBalance: 46.47, totalPayments: 5, createdAt: daysAgo(150) },
  { id: 'sub_002', subscriptionPubkey: 'A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8S9t0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', service: MOCK_SERVICES.find(s => s.id === 'spotify'), planId: 'spotify-individual', paymentAmount: 10.99, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(15), status: 'active', escrowBalance: 32.97, totalPayments: 12, createdAt: daysAgo(365) },
  { id: 'sub_003', subscriptionPubkey: 'Z9y8X7w6V5u4T3s2R1q0P9o8N7m6L5k4J3i2H1g0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'github', service: MOCK_SERVICES.find(s => s.id === 'github'), planId: 'github-pro', paymentAmount: 4, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(22), status: 'active', escrowBalance: 48, totalPayments: 24, createdAt: daysAgo(730) },
  { id: 'sub_004', subscriptionPubkey: 'F6g7H8i9J0k1L2m3N4o5P6q7R8s9T0u1V2w3X4y5', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'figma', service: MOCK_SERVICES.find(s => s.id === 'figma'), planId: 'figma-professional', paymentAmount: 15, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(7), status: 'active', escrowBalance: 45, totalPayments: 8, createdAt: daysAgo(240) },
  { id: 'sub_005', subscriptionPubkey: 'Q1w2E3r4T5y6U7i8O9p0A1s2D3f4G5h6J7k8L9z0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'vercel', service: MOCK_SERVICES.find(s => s.id === 'vercel'), planId: 'vercel-pro', paymentAmount: 20, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(12), status: 'active', escrowBalance: 60, totalPayments: 6, createdAt: daysAgo(180) },
  { id: 'sub_006', subscriptionPubkey: 'M5n6B7v8C9x0Z1a2S3d4F5g6H7j8K9l0', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'openai', service: MOCK_SERVICES.find(s => s.id === 'openai'), planId: 'openai-plus', paymentAmount: 20, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(18), status: 'active', escrowBalance: 40, totalPayments: 4, createdAt: daysAgo(120) },
  { id: 'sub_007', subscriptionPubkey: 'P0o9I8u7Y6t5R4e3W2q1A0z9X8c7V6b5', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'notion', service: MOCK_SERVICES.find(s => s.id === 'notion'), planId: 'notion-plus', paymentAmount: 10, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysFromNow(25), status: 'paused', escrowBalance: 20, totalPayments: 3, createdAt: daysAgo(90) },
  { id: 'sub_008', subscriptionPubkey: 'L1k2J3h4G5f6D7s8A9q0W1e2R3t4Y5u6', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'dropbox', service: MOCK_SERVICES.find(s => s.id === 'dropbox'), planId: 'dropbox-plus', paymentAmount: 11.99, token: 'USDC', billingInterval: 'monthly', nextPaymentDate: daysAgo(10), status: 'cancelled', escrowBalance: 0, totalPayments: 6, createdAt: daysAgo(200), cancelledAt: daysAgo(10) },
];

export const MOCK_TRANSACTIONS: Transaction[] = [
  { id: 'tx_001', txSignature: '5wHu1qwLmPh7rEvZrMpQzV9NL5FGPqjwJG6VqJqfbcNu3Kz3y8nX', subscriptionId: 'sub_001', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', service: MOCK_SERVICES.find(s => s.id === 'netflix'), amount: 15.49, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(27), blockNumber: 234567890, description: 'Netflix Standard - Monthly subscription' },
  { id: 'tx_001b', txSignature: '2xPr3qsNlOf8rFuYsMoRzU0MK6FHPrkvKH7WsKsgcdOt4Lz4z9oY', subscriptionId: 'sub_001', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', service: MOCK_SERVICES.find(s => s.id === 'netflix'), amount: 46.47, token: 'USDC', type: 'escrow_fund', status: 'success', timestamp: daysAgo(150), blockNumber: 234567800, description: 'Netflix - Escrow funded (3 months)' },
  { id: 'tx_002', txSignature: '4vGt0pwKlOg6qDuYrLoQyU8MK4EOomvIG5UUoIoebYMt2Jy2x7mW', subscriptionId: 'sub_002', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', service: MOCK_SERVICES.find(s => s.id === 'spotify'), amount: 10.99, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(15), blockNumber: 234567891, description: 'Spotify Individual - Monthly subscription' },
  { id: 'tx_002b', txSignature: '3uEt1owLkNe5pDtXqLoQxT9LK5DOomvHF5TTnHncbXMs2Jy2x8nV', subscriptionId: 'sub_002', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', service: MOCK_SERVICES.find(s => s.id === 'spotify'), amount: 32.97, token: 'USDC', type: 'topup', status: 'success', timestamp: daysAgo(45), blockNumber: 234567850, description: 'Spotify - Escrow top-up (3 months)' },
  { id: 'tx_003', txSignature: '3uFs9ovJkNf5pCtXqKnPxT7LJ3DNnluHF4TTnHndaXLs1Ix1w6lV', subscriptionId: 'sub_003', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'github', service: MOCK_SERVICES.find(s => s.id === 'github'), amount: 4, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(8), blockNumber: 234567892, description: 'GitHub Pro - Monthly subscription' },
  { id: 'tx_004', txSignature: '2tEr8nuIjMe4oBsWpJmOwS6KI2CMmktGE3SSbGkc9WKr0Hw0v5kU', subscriptionId: 'sub_004', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'figma', service: MOCK_SERVICES.find(s => s.id === 'figma'), amount: 45, token: 'USDC', type: 'escrow_fund', status: 'success', timestamp: daysAgo(5), blockNumber: 234567893, description: 'Figma Professional - Escrow funded (3 months)' },
  { id: 'tx_004b', txSignature: '1sEq7muHiLd4nBrVoIlNvR6JH2BMljsFC3SSaGkc0VJq9Hv9u5jS', subscriptionId: 'sub_004', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'figma', service: MOCK_SERVICES.find(s => s.id === 'figma'), amount: 15, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(30), blockNumber: 234567870, description: 'Figma Professional - Monthly subscription' },
  { id: 'tx_005', txSignature: '1sDq7mtHiLd3nArVoIlNvR5JH1BLljsFC2RRaFjb8VJq9Gv9u4jT', subscriptionId: 'sub_005', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'vercel', service: MOCK_SERVICES.find(s => s.id === 'vercel'), amount: 20, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(2), blockNumber: 234567894, description: 'Vercel Pro - Monthly subscription' },
  { id: 'tx_006', txSignature: '6yJu2rxMjPg8sGuZtNqSaX2OM7GIQskxLI8XuLsfdCP6tMz4y0pZ', subscriptionId: 'sub_006', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'openai', service: MOCK_SERVICES.find(s => s.id === 'openai'), amount: 20, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(12), blockNumber: 234567895, description: 'ChatGPT Plus - Monthly subscription' },
  { id: 'tx_007', txSignature: '7zKv3syNkQh9tHvAuOrTbY3PN8HJRtlyMJ9YvMtgeDQ7uNa5z1qA', subscriptionId: 'sub_006', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'openai', service: MOCK_SERVICES.find(s => s.id === 'openai'), amount: 40, token: 'USDC', type: 'escrow_fund', status: 'success', timestamp: daysAgo(120), blockNumber: 234567800, description: 'OpenAI - Escrow funded (2 months)' },
  { id: 'tx_008', txSignature: '8aLw4tzOlRi0uIwBvPsUcZ4QO9IKSumzNK0ZwNuhfER8vOb6a2rB', subscriptionId: 'sub_008', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'dropbox', service: MOCK_SERVICES.find(s => s.id === 'dropbox'), amount: 23.98, token: 'USDC', type: 'refund', status: 'success', timestamp: daysAgo(10), blockNumber: 234567896, description: 'Dropbox Plus - Escrow refund on cancellation' },
  { id: 'tx_009', txSignature: '9bMx5uAPmSj1vJxCwQtVdA5RP0JLTvnaOL1AxOvigFS9wPc7b3sC', subscriptionId: 'sub_008', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'dropbox', service: MOCK_SERVICES.find(s => s.id === 'dropbox'), amount: 0, token: 'USDC', type: 'cancellation', status: 'success', timestamp: daysAgo(10), blockNumber: 234567897, description: 'Dropbox Plus - Subscription cancelled' },
  { id: 'tx_010', txSignature: '0cNy6vBQnTk2wKyDxRuWeB6SQ1KMUwoboM2ByPwjhGT0xQd8c4tD', subscriptionId: 'sub_001', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'netflix', service: MOCK_SERVICES.find(s => s.id === 'netflix'), amount: 46.47, token: 'USDC', type: 'creation', status: 'success', timestamp: daysAgo(150), blockNumber: 234567750, description: 'Netflix Standard - Subscription created' },
  { id: 'tx_011', txSignature: '1dOz7wCRoUl3xLzEySvXfC7TR2LNVxpcpN3CzQxkhHU1yRe9d5uE', subscriptionId: 'sub_002', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'spotify', service: MOCK_SERVICES.find(s => s.id === 'spotify'), amount: 10.99, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(45), blockNumber: 234567860, description: 'Spotify Individual - Monthly subscription' },
  { id: 'tx_012', txSignature: '2ePA8xDSpVm4yMaFzTwYgD8US3MOWyqdqO4DaRyliIV2zSf0e6vF', subscriptionId: 'sub_003', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'github', service: MOCK_SERVICES.find(s => s.id === 'github'), amount: 4, token: 'USDC', type: 'payment', status: 'success', timestamp: daysAgo(38), blockNumber: 234567865, description: 'GitHub Pro - Monthly subscription' },
  { id: 'tx_013', txSignature: '3fQB9yETqWn5zNbGaUxZhE9VT4NPXzrerP5EbSzmiJW3aTg1f7wG', subscriptionId: 'sub_007', walletAddress: DEMO_WALLET_ADDRESS, serviceId: 'notion', service: MOCK_SERVICES.find(s => s.id === 'notion'), amount: 10, token: 'USDC', type: 'payment', status: 'pending', timestamp: daysAgo(0), description: 'Notion Plus - Payment processing' },
];

export const TOKEN_PRICES: Record<TokenType, number> = { SOL: 175.50, USDC: 1.0, USDT: 1.0 };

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

export const DEMO_ANALYTICS = {
  monthlySpendingHistory: [
    { month: 'Jul', spending: 45.97, subscriptions: 3 },
    { month: 'Aug', spending: 55.97, subscriptions: 4 },
    { month: 'Sep', spending: 75.94, subscriptions: 5 },
    { month: 'Oct', spending: 85.93, subscriptions: 6 },
    { month: 'Nov', spending: 97.47, subscriptions: 7 },
    { month: 'Dec', spending: 96.47, subscriptions: 6 },
  ],
  categoryBreakdown: [
    { category: 'Streaming', amount: 26.48, percentage: 27, color: 'bg-primary' },
    { category: 'Development', amount: 44.00, percentage: 46, color: 'bg-secondary' },
    { category: 'Productivity', amount: 25.00, percentage: 26, color: 'bg-accent' },
    { category: 'Storage', amount: 0, percentage: 0, color: 'bg-warning' },
  ],
  upcomingPayments: [
    { service: 'Netflix', date: 'Jan 6', amount: 15.49, daysUntil: 3 },
    { service: 'Figma', date: 'Jan 10', amount: 15.00, daysUntil: 7 },
    { service: 'Vercel', date: 'Jan 15', amount: 20.00, daysUntil: 12 },
    { service: 'Spotify', date: 'Jan 18', amount: 10.99, daysUntil: 15 },
  ],
  insights: [
    { type: 'savings', title: 'Potential Savings Detected', description: 'Switching to Spotify Duo with a friend could save you $3/month each.', action: 'View Details' },
    { type: 'warning', title: 'Low Escrow Balance', description: 'Your Notion escrow will run out after the next payment.', action: 'Top Up' },
    { type: 'info', title: 'Annual Plans Available', description: 'Save 16% on Netflix by switching to annual billing.', action: 'Compare Plans' },
  ],
};

export const getDemoStats = () => {
  const activeSubscriptions = MOCK_SUBSCRIPTIONS.filter(s => s.status === 'active');
  const totalMonthly = activeSubscriptions.reduce((acc, sub) => acc + sub.paymentAmount, 0);
  const totalEscrow = activeSubscriptions.reduce((acc, sub) => acc + sub.escrowBalance, 0);
  const nextPayment = activeSubscriptions.reduce((closest, sub) => {
    if (!closest) return sub;
    return new Date(sub.nextPaymentDate) < new Date(closest.nextPaymentDate) ? sub : closest;
  }, null as Subscription | null);
  return {
    activeSubscriptions: activeSubscriptions.length,
    monthlySpending: totalMonthly,
    totalEscrow,
    nextPaymentDate: nextPayment?.nextPaymentDate || null,
    nextPaymentAmount: nextPayment?.paymentAmount || null,
    nextPaymentService: nextPayment?.service?.name || null,
    totalSpentAllTime: MOCK_TRANSACTIONS.filter(tx => tx.type === 'payment' && tx.status === 'success').reduce((acc, tx) => acc + tx.amount, 0),
  };
};

export const getServiceById = (id: string) => MOCK_SERVICES.find(s => s.id === id);
export const getSubscriptionById = (id: string) => MOCK_SUBSCRIPTIONS.find(s => s.id === id);
export const getTransactionsForSubscription = (subscriptionId: string) => MOCK_TRANSACTIONS.filter(tx => tx.subscriptionId === subscriptionId);
