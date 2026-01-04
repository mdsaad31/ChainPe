// Subscription Status
export type SubscriptionStatus = 'active' | 'cancelled' | 'paused' | 'insufficient_funds';

// Billing Interval
export type BillingInterval = 'weekly' | 'monthly';

// Token Types
export type TokenType = 'SOL' | 'USDC' | 'USDT';

// Transaction Types
export type TransactionType = 'payment' | 'cancellation' | 'topup' | 'creation' | 'escrow_fund' | 'refund';

// Transaction Status
export type TransactionStatus = 'success' | 'pending' | 'failed' | 'completed';

// Service Category
export type ServiceCategory =
  | 'streaming'
  | 'productivity'
  | 'development'
  | 'gaming'
  | 'education'
  | 'storage'
  | 'communication'
  | 'other';

// Service Plan
export interface ServicePlan {
  id: string;
  name: string;
  price: number;
  token: TokenType;
  billingInterval: BillingInterval;
  features: string[];
}

// Service
export interface Service {
  id: string;
  name: string;
  category: ServiceCategory;
  logoUrl: string;
  description: string;
  website: string;
  supportedTokens: TokenType[];
  plans: ServicePlan[];
  walletAddress: string; // Service provider's wallet
}

// Subscription
export interface Subscription {
  id: string;
  subscriptionPubkey: string;
  walletAddress: string;
  serviceId: string;
  service?: Service;
  planId: string;
  paymentAmount: number;
  token: TokenType;
  billingInterval: BillingInterval;
  nextPaymentDate: Date;
  status: SubscriptionStatus;
  escrowBalance: number;
  totalPayments: number;
  createdAt: Date;
  cancelledAt?: Date;
}

// Transaction
export interface Transaction {
  id: string;
  txSignature: string;
  subscriptionId: string;
  walletAddress: string;
  serviceId: string;
  service?: Service;
  amount: number;
  token: TokenType;
  type: TransactionType;
  status: TransactionStatus;
  timestamp: Date;
  blockNumber?: number;
  description?: string;
}

// User
export interface User {
  id: string;
  walletAddress: string;
  createdAt: Date;
  preferences: UserPreferences;
  notificationSettings: NotificationSettings;
}

export interface UserPreferences {
  theme: 'dark' | 'light';
  currency: 'USD' | 'EUR' | 'GBP';
  defaultToken: TokenType;
}

export interface NotificationSettings {
  emailEnabled: boolean;
  email?: string;
  upcomingPayments: boolean;
  lowBalance: boolean;
  paymentConfirmations: boolean;
}

// Stats
export interface DashboardStats {
  activeSubscriptions: number;
  monthlySpending: number;
  nextPaymentDate: Date | null;
  nextPaymentAmount: number | null;
  nextPaymentService: string | null;
  totalSpentAllTime: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

// Form Types
export interface CreateSubscriptionForm {
  serviceId: string;
  planId: string;
  token: TokenType;
  escrowMonths: number;
}

// Smart Contract Types
export interface SubscriptionAccountData {
  subscriber: string;
  serviceProvider: string;
  serviceId: string;
  paymentAmount: bigint;
  billingInterval: bigint;
  nextExecution: bigint;
  escrowBalance: bigint;
  totalPaymentsMade: number;
  status: number;
  createdAt: bigint;
  bump: number;
}

// Events
export interface SubscriptionCreatedEvent {
  subscription: string;
  subscriber: string;
  serviceId: string;
  paymentAmount: bigint;
  billingInterval: bigint;
  timestamp: bigint;
}

export interface PaymentExecutedEvent {
  subscription: string;
  amount: bigint;
  paymentNumber: number;
  nextPayment: bigint;
  remainingBalance: bigint;
  timestamp: bigint;
}

export interface SubscriptionCancelledEvent {
  subscription: string;
  refundAmount: bigint;
  timestamp: bigint;
}
