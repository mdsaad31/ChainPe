'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { motion } from 'framer-motion';
import {
  CreditCard,
  DollarSign,
  Clock,
  TrendingUp,
  Plus,
  AlertCircle,
  Eye,
  Loader2,
} from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { SubscriptionCard } from '@/components/subscriptions/SubscriptionCard';
import { UpcomingPayments } from '@/components/subscriptions/UpcomingPayments';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import { useDemoStore, DEMO_WALLET_ADDRESS } from '@/stores/demoStore';
import { useSubscriptions, useStats } from '@/hooks/useData';
import Link from 'next/link';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4 },
  },
};

export default function DashboardPage() {
  const { connected, publicKey } = useWallet();
  const { isDemoMode, disableDemoMode } = useDemoStore();
  const router = useRouter();

  const { subscriptions, isLoading: subsLoading, cancelSubscription, pauseSubscription, resumeSubscription } = useSubscriptions();
  const { stats, isLoading: statsLoading } = useStats();

  useEffect(() => {
    if (!connected && !isDemoMode) {
      router.push('/');
    }
  }, [connected, isDemoMode, router]);

  if (!connected && !isDemoMode) {
    return null;
  }

  const walletAddress = isDemoMode ? DEMO_WALLET_ADDRESS : publicKey?.toBase58() || '';
  const activeSubscriptions = subscriptions.filter(s => s.status === 'active');
  const isLoading = subsLoading || statsLoading;

  const statCards = [
    {
      title: 'Active Subscriptions',
      value: stats?.activeSubscriptions?.toString() || '0',
      icon: CreditCard,
      color: 'text-primary',
      bgColor: 'bg-primary/10',
    },
    {
      title: 'Monthly Spending',
      value: formatCurrency(stats?.monthlySpending || 0),
      icon: DollarSign,
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    {
      title: 'Next Payment',
      value: stats?.nextPaymentDate ? formatRelativeTime(stats.nextPaymentDate) : 'No upcoming',
      subtitle: stats?.nextPaymentService || undefined,
      icon: Clock,
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Demo Mode Banner */}
            {isDemoMode && (
              <motion.div
                variants={itemVariants}
                className="mb-6 p-4 bg-gradient-to-r from-secondary/20 to-primary/20 border border-secondary/30 rounded-xl flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-secondary/20 rounded-full flex items-center justify-center">
                    <Eye className="w-5 h-5 text-secondary" />
                  </div>
                  <div>
                    <p className="text-text-primary font-semibold">Demo Mode Active</p>
                    <p className="text-text-secondary text-sm">
                      Changes are saved locally. Connect a wallet for real subscriptions.
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    disableDemoMode();
                    router.push('/');
                  }}
                >
                  Exit Demo
                </Button>
              </motion.div>
            )}

            {/* Header */}
            <motion.div variants={itemVariants} className="mb-8">
              <h1 className="font-heading text-h2 text-text-primary mb-2">
                Dashboard
              </h1>
              <p className="text-text-secondary">
                {isDemoMode 
                  ? 'Explore the demo account with sample subscriptions'
                  : 'Manage your crypto subscriptions in one place'}
              </p>
            </motion.div>

            {/* Stats Grid */}
            <motion.div
              variants={itemVariants}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
            >
              {statCards.map((stat) => (
                <Card key={stat.title} variant="elevated" padding="md">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-small text-text-secondary mb-1">
                        {stat.title}
                      </p>
                      {isLoading ? (
                        <div className="h-8 w-20 bg-surface-elevated animate-pulse rounded" />
                      ) : (
                        <>
                          <p className="font-heading text-2xl font-bold text-text-primary">
                            {stat.value}
                          </p>
                          {stat.subtitle && (
                            <p className="text-tiny text-text-tertiary mt-1">
                              {stat.subtitle}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                      <stat.icon className={`h-5 w-5 ${stat.color}`} />
                    </div>
                  </div>
                </Card>
              ))}
            </motion.div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Subscriptions Column */}
              <motion.div variants={itemVariants} className="lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-heading text-h3 text-text-primary">
                    Active Subscriptions
                  </h2>
                  <Link href="/services">
                    <Button variant="outline" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                      Add New
                    </Button>
                  </Link>
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : activeSubscriptions.length > 0 ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {activeSubscriptions.map((subscription, index) => (
                      <motion.div
                        key={subscription.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <SubscriptionCard 
                          subscription={subscription} 
                          onCancel={() => cancelSubscription(subscription.id)}
                          onPause={() => pauseSubscription(subscription.id)}
                          onResume={() => resumeSubscription(subscription.id)}
                        />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <Card variant="default" className="text-center py-12">
                    <CreditCard className="h-12 w-12 text-text-tertiary mx-auto mb-4" />
                    <h3 className="font-heading text-lg text-text-primary mb-2">
                      No active subscriptions
                    </h3>
                    <p className="text-text-secondary mb-4">
                      Start by adding your first crypto subscription
                    </p>
                    <Link href="/services">
                      <Button leftIcon={<Plus className="h-4 w-4" />}>
                        Browse Services
                      </Button>
                    </Link>
                  </Card>
                )}
              </motion.div>

              {/* Sidebar */}
              <motion.div variants={itemVariants} className="space-y-6">
                {/* Upcoming Payments */}
                <UpcomingPayments subscriptions={activeSubscriptions} />

                {/* Quick Actions */}
                <Card variant="elevated">
                  <CardHeader>
                    <CardTitle className="text-lg">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 pt-4">
                    <Link href="/services" className="block">
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                        leftIcon={<Plus className="h-4 w-4" />}
                      >
                        Add Subscription
                      </Button>
                    </Link>
                    <Link href="/transactions" className="block">
                      <Button
                        variant="ghost"
                        className="w-full justify-start"
                        leftIcon={<TrendingUp className="h-4 w-4" />}
                      >
                        View Transactions
                      </Button>
                    </Link>
                  </CardContent>
                </Card>

                {/* Low Balance Warning */}
                {activeSubscriptions.some(s => s.escrowBalance < s.paymentAmount * 2) && (
                  <Card variant="default" className="border-warning/50 bg-warning/5">
                    <div className="flex gap-3">
                      <AlertCircle className="h-5 w-5 text-warning flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="font-medium text-text-primary text-small">
                          Low Balance Warning
                        </p>
                        <p className="text-tiny text-text-secondary mt-1">
                          Some subscriptions have low escrow balance. Consider topping up to avoid interruptions.
                        </p>
                        <Button variant="ghost" size="sm" className="mt-2 -ml-2">
                          View Details
                        </Button>
                      </div>
                    </div>
                  </Card>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
