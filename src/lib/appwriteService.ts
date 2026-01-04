import { databases, DATABASE_ID, COLLECTIONS, ID, Query } from './appwrite';
import { Subscription, Transaction, TokenType, SubscriptionStatus } from '@/types';
import { SERVICES, getServiceById } from '@/stores/dataStore';

// Helper functions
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

// Transform Appwrite document to Subscription
const docToSubscription = (doc: any): Subscription => ({
  id: doc.$id,
  subscriptionPubkey: doc.subscriptionPubkey,
  walletAddress: doc.walletAddress,
  serviceId: doc.serviceId,
  planId: doc.planId,
  paymentAmount: doc.paymentAmount,
  token: doc.token as TokenType,
  billingInterval: doc.billingInterval,
  nextPaymentDate: new Date(doc.nextPaymentDate),
  status: doc.status as SubscriptionStatus,
  escrowBalance: doc.escrowBalance,
  totalPayments: doc.totalPayments,
  createdAt: new Date(doc.createdAt),
  cancelledAt: doc.cancelledAt ? new Date(doc.cancelledAt) : undefined,
});

// Transform Appwrite document to Transaction
const docToTransaction = (doc: any): Transaction => ({
  id: doc.$id,
  txSignature: doc.txSignature,
  subscriptionId: doc.subscriptionId,
  walletAddress: doc.walletAddress,
  serviceId: doc.serviceId,
  amount: doc.amount,
  token: doc.token as TokenType,
  type: doc.type,
  status: doc.status,
  timestamp: new Date(doc.timestamp),
  blockNumber: doc.blockNumber,
  description: doc.description,
});

// Subscription API
export const subscriptionApi = {
  // Get all subscriptions for a wallet
  async getByWallet(walletAddress: string): Promise<Subscription[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.SUBSCRIPTIONS,
        [Query.equal('walletAddress', walletAddress), Query.orderDesc('createdAt')]
      );
      return response.documents.map(docToSubscription);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      return [];
    }
  },

  // Get subscription by ID
  async getById(id: string): Promise<Subscription | null> {
    try {
      const doc = await databases.getDocument(DATABASE_ID, COLLECTIONS.SUBSCRIPTIONS, id);
      return docToSubscription(doc);
    } catch (error) {
      console.error('Error fetching subscription:', error);
      return null;
    }
  },

  // Create new subscription
  async create(
    walletAddress: string,
    serviceId: string,
    planId: string,
    escrowMonths: number,
    token: TokenType
  ): Promise<Subscription | null> {
    try {
      const service = getServiceById(serviceId);
      const plan = service?.plans.find(p => p.id === planId);

      if (!service || !plan) {
        throw new Error('Service or plan not found');
      }

      const escrowAmount = plan.price * escrowMonths;
      const now = new Date();
      const nextPayment = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

      // Create subscription document
      const subscriptionData = {
        subscriptionPubkey: generatePubkey(),
        walletAddress,
        serviceId,
        planId,
        paymentAmount: plan.price,
        token,
        billingInterval: plan.billingInterval,
        nextPaymentDate: nextPayment.toISOString(),
        status: 'active',
        escrowBalance: escrowAmount,
        totalPayments: 0,
        createdAt: now.toISOString(),
      };

      const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.SUBSCRIPTIONS,
        ID.unique(),
        subscriptionData
      );

      const subscription = docToSubscription(doc);

      // Create transactions
      await transactionApi.create({
        subscriptionId: subscription.id,
        walletAddress,
        serviceId,
        amount: escrowAmount,
        token,
        type: 'creation',
        description: `${service.name} ${plan.name} - Subscription created`,
      });

      await transactionApi.create({
        subscriptionId: subscription.id,
        walletAddress,
        serviceId,
        amount: escrowAmount,
        token,
        type: 'escrow_fund',
        description: `${service.name} - Escrow funded (${escrowMonths} months)`,
      });

      return subscription;
    } catch (error) {
      console.error('Error creating subscription:', error);
      return null;
    }
  },

  // Cancel subscription
  async cancel(id: string): Promise<boolean> {
    try {
      const subscription = await this.getById(id);
      if (!subscription) return false;

      const service = getServiceById(subscription.serviceId);
      const refundAmount = subscription.escrowBalance;

      // Update subscription status
      await databases.updateDocument(DATABASE_ID, COLLECTIONS.SUBSCRIPTIONS, id, {
        status: 'cancelled',
        escrowBalance: 0,
        cancelledAt: new Date().toISOString(),
      });

      // Create cancellation transaction
      await transactionApi.create({
        subscriptionId: id,
        walletAddress: subscription.walletAddress,
        serviceId: subscription.serviceId,
        amount: 0,
        token: subscription.token,
        type: 'cancellation',
        description: `${service?.name || 'Service'} - Subscription cancelled`,
      });

      // Create refund transaction if there's escrow balance
      if (refundAmount > 0) {
        await transactionApi.create({
          subscriptionId: id,
          walletAddress: subscription.walletAddress,
          serviceId: subscription.serviceId,
          amount: refundAmount,
          token: subscription.token,
          type: 'refund',
          description: `${service?.name || 'Service'} - Escrow refund on cancellation`,
        });
      }

      return true;
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      return false;
    }
  },

  // Pause subscription
  async pause(id: string): Promise<boolean> {
    try {
      await databases.updateDocument(DATABASE_ID, COLLECTIONS.SUBSCRIPTIONS, id, {
        status: 'paused',
      });
      return true;
    } catch (error) {
      console.error('Error pausing subscription:', error);
      return false;
    }
  },

  // Resume subscription
  async resume(id: string): Promise<boolean> {
    try {
      await databases.updateDocument(DATABASE_ID, COLLECTIONS.SUBSCRIPTIONS, id, {
        status: 'active',
      });
      return true;
    } catch (error) {
      console.error('Error resuming subscription:', error);
      return false;
    }
  },

  // Top up escrow
  async topUp(id: string, amount: number): Promise<boolean> {
    try {
      const subscription = await this.getById(id);
      if (!subscription) return false;

      const service = getServiceById(subscription.serviceId);

      await databases.updateDocument(DATABASE_ID, COLLECTIONS.SUBSCRIPTIONS, id, {
        escrowBalance: subscription.escrowBalance + amount,
      });

      await transactionApi.create({
        subscriptionId: id,
        walletAddress: subscription.walletAddress,
        serviceId: subscription.serviceId,
        amount,
        token: subscription.token,
        type: 'topup',
        description: `${service?.name || 'Service'} - Escrow top-up`,
      });

      return true;
    } catch (error) {
      console.error('Error topping up escrow:', error);
      return false;
    }
  },
};

// Transaction API
export const transactionApi = {
  // Get all transactions for a wallet
  async getByWallet(walletAddress: string): Promise<Transaction[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TRANSACTIONS,
        [Query.equal('walletAddress', walletAddress), Query.orderDesc('timestamp')]
      );
      return response.documents.map(docToTransaction);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  },

  // Get transactions for a subscription
  async getBySubscription(subscriptionId: string): Promise<Transaction[]> {
    try {
      const response = await databases.listDocuments(
        DATABASE_ID,
        COLLECTIONS.TRANSACTIONS,
        [Query.equal('subscriptionId', subscriptionId), Query.orderDesc('timestamp')]
      );
      return response.documents.map(docToTransaction);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      return [];
    }
  },

  // Create transaction
  async create(data: {
    subscriptionId: string;
    walletAddress: string;
    serviceId: string;
    amount: number;
    token: TokenType;
    type: string;
    description?: string;
  }): Promise<Transaction | null> {
    try {
      const transactionData = {
        txSignature: generateTxSignature(),
        subscriptionId: data.subscriptionId,
        walletAddress: data.walletAddress,
        serviceId: data.serviceId,
        amount: data.amount,
        token: data.token,
        type: data.type,
        status: 'success',
        timestamp: new Date().toISOString(),
        blockNumber: Math.floor(Math.random() * 1000000) + 234000000,
        description: data.description || '',
      };

      const doc = await databases.createDocument(
        DATABASE_ID,
        COLLECTIONS.TRANSACTIONS,
        ID.unique(),
        transactionData
      );

      return docToTransaction(doc);
    } catch (error) {
      console.error('Error creating transaction:', error);
      return null;
    }
  },
};

// Stats helper
export const getWalletStats = async (walletAddress: string) => {
  const subscriptions = await subscriptionApi.getByWallet(walletAddress);
  const activeSubscriptions = subscriptions.filter(s => s.status === 'active');
  const totalMonthly = activeSubscriptions.reduce((acc, sub) => acc + sub.paymentAmount, 0);
  const totalEscrow = activeSubscriptions.reduce((acc, sub) => acc + sub.escrowBalance, 0);

  const nextPayment = activeSubscriptions.reduce((closest, sub) => {
    if (!closest) return sub;
    return new Date(sub.nextPaymentDate) < new Date(closest.nextPaymentDate) ? sub : closest;
  }, null as Subscription | null);

  const nextService = nextPayment ? getServiceById(nextPayment.serviceId) : null;

  return {
    activeSubscriptions: activeSubscriptions.length,
    monthlySpending: totalMonthly,
    totalEscrow,
    nextPaymentDate: nextPayment?.nextPaymentDate || null,
    nextPaymentAmount: nextPayment?.paymentAmount || null,
    nextPaymentService: nextService?.name || null,
  };
};
