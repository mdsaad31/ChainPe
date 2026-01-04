'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  Download,
  ExternalLink,
  ArrowUpRight,
  ArrowDownRight,
  RefreshCw,
  Calendar,
  ChevronDown,
  Loader2,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Transaction, TransactionStatus, TransactionType } from '@/types';
import { formatToken, formatDate, truncateAddress } from '@/lib/utils';
import { useDemoStore } from '@/stores/demoStore';
import { useTransactions } from '@/hooks/useData';

const statusOptions = [
  { value: 'all', label: 'All Status' },
  { value: 'success', label: 'Success' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
];

const typeOptions = [
  { value: 'all', label: 'All Types' },
  { value: 'payment', label: 'Payment' },
  { value: 'topup', label: 'Top Up' },
  { value: 'cancellation', label: 'Cancellation' },
  { value: 'creation', label: 'Creation' },
];

const dateOptions = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
  { value: 'all', label: 'All time' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

function TransactionRow({ transaction }: { transaction: Transaction }) {
  const service = transaction.service;
  
  const typeConfig: Record<TransactionType, { icon: React.ElementType; color: string; label: string }> = {
    payment: { icon: ArrowUpRight, color: 'text-error', label: 'Payment' },
    topup: { icon: ArrowDownRight, color: 'text-success', label: 'Top Up' },
    cancellation: { icon: RefreshCw, color: 'text-warning', label: 'Cancellation' },
    creation: { icon: ArrowDownRight, color: 'text-primary', label: 'Creation' },
    escrow_fund: { icon: ArrowDownRight, color: 'text-success', label: 'Escrow Fund' },
    refund: { icon: ArrowDownRight, color: 'text-success', label: 'Refund' },
  };

  const statusConfig: Record<TransactionStatus, { variant: 'success' | 'warning' | 'error'; label: string }> = {
    success: { variant: 'success', label: 'Success' },
    completed: { variant: 'success', label: 'Completed' },
    pending: { variant: 'warning', label: 'Pending' },
    failed: { variant: 'error', label: 'Failed' },
  };

  const TypeIcon = typeConfig[transaction.type].icon;

  return (
    <motion.tr
      variants={itemVariants}
      className="border-b border-border hover:bg-surface-elevated/50 transition-colors"
    >
      <td className="py-4 px-4">
        <p className="text-small text-text-primary">{formatDate(transaction.timestamp)}</p>
      </td>
      <td className="py-4 px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-surface-elevated rounded-lg flex items-center justify-center">
            <span className="font-heading font-bold text-primary">
              {service?.name.charAt(0) || 'S'}
            </span>
          </div>
          <div>
            <p className="font-medium text-text-primary">{service?.name || 'Unknown'}</p>
            <div className="flex items-center gap-1">
              <TypeIcon className={`h-3 w-3 ${typeConfig[transaction.type].color}`} />
              <span className="text-tiny text-text-tertiary">
                {typeConfig[transaction.type].label}
              </span>
            </div>
          </div>
        </div>
      </td>
      <td className="py-4 px-4">
        <p className={`font-mono ${transaction.type === 'payment' ? 'text-text-primary' : 'text-success'}`}>
          {transaction.type === 'payment' ? '-' : '+'}
          {formatToken(transaction.amount, transaction.token)}
        </p>
      </td>
      <td className="py-4 px-4">
        <Badge variant={statusConfig[transaction.status].variant} dot>
          {statusConfig[transaction.status].label}
        </Badge>
      </td>
      <td className="py-4 px-4">
        <a
          href={`https://solscan.io/tx/${transaction.txSignature}?cluster=devnet`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-mono text-small text-text-secondary hover:text-primary transition-colors"
        >
          {truncateAddress(transaction.txSignature, 4)}
          <ExternalLink className="h-3 w-3" />
        </a>
      </td>
    </motion.tr>
  );
}

function TransactionCard({ transaction }: { transaction: Transaction }) {
  const service = transaction.service;
  
  const typeConfig: Record<TransactionType, { icon: React.ElementType; color: string; label: string }> = {
    payment: { icon: ArrowUpRight, color: 'text-error', label: 'Payment' },
    topup: { icon: ArrowDownRight, color: 'text-success', label: 'Top Up' },
    cancellation: { icon: RefreshCw, color: 'text-warning', label: 'Cancellation' },
    creation: { icon: ArrowDownRight, color: 'text-primary', label: 'Creation' },
    escrow_fund: { icon: ArrowDownRight, color: 'text-success', label: 'Escrow Fund' },
    refund: { icon: RefreshCw, color: 'text-warning', label: 'Refund' },
  };

  const statusConfig: Record<TransactionStatus, { variant: 'success' | 'warning' | 'error'; label: string }> = {
    success: { variant: 'success', label: 'Success' },
    pending: { variant: 'warning', label: 'Pending' },
    failed: { variant: 'error', label: 'Failed' },
    completed: { variant: 'success', label: 'Completed' },
  };

  const TypeIcon = typeConfig[transaction.type].icon;

  return (
    <motion.div variants={itemVariants}>
      <Card variant="default" padding="md">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-surface-elevated rounded-lg flex items-center justify-center">
              <span className="font-heading font-bold text-primary">
                {service?.name.charAt(0) || 'S'}
              </span>
            </div>
            <div>
              <p className="font-medium text-text-primary">{service?.name || 'Unknown'}</p>
              <div className="flex items-center gap-1">
                <TypeIcon className={`h-3 w-3 ${typeConfig[transaction.type].color}`} />
                <span className="text-tiny text-text-tertiary">
                  {typeConfig[transaction.type].label}
                </span>
              </div>
            </div>
          </div>
          <Badge variant={statusConfig[transaction.status].variant} dot>
            {statusConfig[transaction.status].label}
          </Badge>
        </div>

        <div className="flex items-center justify-between">
          <p className={`font-mono text-lg font-bold ${transaction.type === 'payment' ? 'text-text-primary' : 'text-success'}`}>
            {transaction.type === 'payment' ? '-' : '+'}
            {formatToken(transaction.amount, transaction.token)}
          </p>
          <p className="text-tiny text-text-tertiary">
            {formatDate(transaction.timestamp)}
          </p>
        </div>

        <div className="mt-3 pt-3 border-t border-border">
          <a
            href={`https://solscan.io/tx/${transaction.txSignature}?cluster=devnet`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-mono text-tiny text-text-secondary hover:text-primary transition-colors"
          >
            {truncateAddress(transaction.txSignature, 6)}
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </Card>
    </motion.div>
  );
}

export default function TransactionsPage() {
  const { connected } = useWallet();
  const router = useRouter();
  const { isDemoMode } = useDemoStore();
  const { transactions, isLoading } = useTransactions();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('30');

  useEffect(() => {
    if (!connected && !isDemoMode) {
      router.push('/');
    }
  }, [connected, isDemoMode, router]);

  if (!connected && !isDemoMode) {
    return null;
  }

  const filteredTransactions = transactions.filter((tx) => {
    // Search filter
    const matchesSearch =
      tx.txSignature.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.service?.name.toLowerCase().includes(searchQuery.toLowerCase());

    // Status filter
    const matchesStatus = statusFilter === 'all' || tx.status === statusFilter;

    // Type filter
    const matchesType = typeFilter === 'all' || tx.type === typeFilter;

    // Date filter
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const days = parseInt(dateFilter);
      const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      matchesDate = new Date(tx.timestamp) >= cutoffDate;
    }

    return matchesSearch && matchesStatus && matchesType && matchesDate;
  });

  // Calculate totals
  const totalSpent = filteredTransactions
    .filter(tx => tx.type === 'payment' && tx.status === 'success')
    .reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="font-heading text-h2 text-text-primary mb-2">
                  Transactions
                </h1>
                <p className="text-text-secondary">
                  View your payment history and transaction details
                </p>
              </div>
              <Button variant="outline" leftIcon={<Download className="h-4 w-4" />}>
                Export CSV
              </Button>
            </div>
          </motion.div>

          {/* Filters */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="mb-6"
          >
            <Card variant="elevated" padding="md">
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search by transaction hash or service..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    leftIcon={<Search className="h-5 w-5" />}
                  />
                </div>
                <div className="flex flex-wrap gap-3">
                  <Select
                    options={dateOptions}
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                  />
                  <Select
                    options={typeOptions}
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                  />
                  <Select
                    options={statusOptions}
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                  />
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Summary Stats */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
          >
            <Card variant="elevated" padding="sm">
              <p className="text-tiny text-text-tertiary mb-1">Total Transactions</p>
              <p className="font-heading text-xl font-bold text-text-primary">
                {filteredTransactions.length}
              </p>
            </Card>
            <Card variant="elevated" padding="sm">
              <p className="text-tiny text-text-tertiary mb-1">Total Spent</p>
              <p className="font-mono text-xl font-bold text-text-primary">
                {formatToken(totalSpent, 'USDC')}
              </p>
            </Card>
            <Card variant="elevated" padding="sm">
              <p className="text-tiny text-text-tertiary mb-1">Successful</p>
              <p className="font-heading text-xl font-bold text-success">
                {filteredTransactions.filter(tx => tx.status === 'success').length}
              </p>
            </Card>
            <Card variant="elevated" padding="sm">
              <p className="text-tiny text-text-tertiary mb-1">Pending</p>
              <p className="font-heading text-xl font-bold text-warning">
                {filteredTransactions.filter(tx => tx.status === 'pending').length}
              </p>
            </Card>
          </motion.div>

          {/* Desktop Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="hidden lg:block"
          >
            <Card variant="default" padding="none">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 text-small font-medium text-text-tertiary">
                        Date/Time
                      </th>
                      <th className="text-left py-3 px-4 text-small font-medium text-text-tertiary">
                        Service
                      </th>
                      <th className="text-left py-3 px-4 text-small font-medium text-text-tertiary">
                        Amount
                      </th>
                      <th className="text-left py-3 px-4 text-small font-medium text-text-tertiary">
                        Status
                      </th>
                      <th className="text-left py-3 px-4 text-small font-medium text-text-tertiary">
                        Tx Hash
                      </th>
                    </tr>
                  </thead>
                  <motion.tbody
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    {filteredTransactions.map((transaction) => (
                      <TransactionRow key={transaction.id} transaction={transaction} />
                    ))}
                  </motion.tbody>
                </table>
              </div>
            </Card>
          </motion.div>

          {/* Mobile Cards */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:hidden space-y-3"
          >
            {filteredTransactions.map((transaction) => (
              <TransactionCard key={transaction.id} transaction={transaction} />
            ))}
          </motion.div>

          {/* Empty State */}
          {filteredTransactions.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <Calendar className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
              <h3 className="font-heading text-lg text-text-primary mb-2">
                No transactions found
              </h3>
              <p className="text-text-secondary mb-4">
                Try adjusting your filters or create a new subscription
              </p>
              <Button
                variant="ghost"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setTypeFilter('all');
                  setDateFilter('all');
                }}
              >
                Clear Filters
              </Button>
            </motion.div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
