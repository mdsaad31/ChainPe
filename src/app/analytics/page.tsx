"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "@solana/wallet-adapter-react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  BarChart3,
  PieChart,
  Calendar,
  ArrowUpRight,
  Wallet,
  Repeat,
  Loader2,
} from "lucide-react";
import { useSubscriptions, useStats, useTransactions } from "@/hooks/useData";
import { formatCurrency } from "@/lib/utils";
import { useDemoStore } from "@/stores/demoStore";

export default function AnalyticsPage() {
  const { connected } = useWallet();
  const router = useRouter();
  const { isDemoMode } = useDemoStore();
  const { subscriptions, isLoading } = useSubscriptions();
  const { transactions } = useTransactions();
  const stats = useStats();

  useEffect(() => {
    if (!connected && !isDemoMode) {
      router.push('/');
    }
  }, [connected, isDemoMode, router]);

  if (!connected && !isDemoMode) {
    return null;
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-8 pt-24 flex items-center justify-center min-h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </main>
    );
  }

  // Calculate analytics from subscription data
  const totalSpending = stats.stats?.monthlySpending || 0;
  const activeCount = stats.stats?.activeSubscriptions || 0;
  const totalEscrow = stats.stats?.totalEscrow || 0;
  const monthlyAverage = totalSpending;

  // Mock historical data
  const monthlyData = [
    { month: "Jan", spending: 45.97, subscriptions: 3 },
    { month: "Feb", spending: 55.97, subscriptions: 4 },
    { month: "Mar", spending: 75.94, subscriptions: 5 },
    { month: "Apr", spending: 85.93, subscriptions: 6 },
    { month: "May", spending: 79.94, subscriptions: 5 },
    { month: "Jun", spending: 87.93, subscriptions: 5 },
  ];

  const categoryBreakdown = [
    { category: "Entertainment", amount: 28.98, percentage: 33, color: "bg-primary" },
    { category: "Development", amount: 24.00, percentage: 27, color: "bg-secondary" },
    { category: "Productivity", amount: 22.00, percentage: 25, color: "bg-accent" },
    { category: "Cloud", amount: 12.95, percentage: 15, color: "bg-warning" },
  ];

  const upcomingPayments = [
    { service: "Spotify Premium", date: "Dec 15", amount: 9.99 },
    { service: "Netflix Standard", date: "Dec 18", amount: 15.49 },
    { service: "GitHub Pro", date: "Dec 20", amount: 4.00 },
    { service: "Figma Professional", date: "Dec 22", amount: 12.00 },
  ];

  const statCards = [
    {
      title: "Total Monthly Spending",
      value: formatCurrency(totalSpending),
      change: "+12.5%",
      trend: "up" as const,
      icon: DollarSign,
    },
    {
      title: "Active Subscriptions",
      value: activeCount.toString(),
      change: "+2 this month",
      trend: "up" as const,
      icon: CreditCard,
    },
    {
      title: "Total in Escrow",
      value: formatCurrency(totalEscrow),
      change: "3.2 months covered",
      trend: "neutral" as const,
      icon: Wallet,
    },
    {
      title: "Average per Subscription",
      value: formatCurrency(totalSpending / activeCount),
      change: "-5.2%",
      trend: "down" as const,
      icon: BarChart3,
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 py-8 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-text-primary mb-2">Analytics</h1>
              <p className="text-text-muted">Track your subscription spending and trends</p>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-surface-light rounded-xl border border-border/50">
              <Calendar className="w-4 h-4 text-text-muted" />
              <span className="text-text-primary text-sm">Last 6 months</span>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:border-primary/30 transition-all">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-primary/10 rounded-xl">
                        <stat.icon className="w-6 h-6 text-primary" />
                      </div>
                      {stat.trend === "up" && (
                        <div className="flex items-center gap-1 text-success text-sm">
                          <TrendingUp className="w-4 h-4" />
                          {stat.change}
                        </div>
                      )}
                      {stat.trend === "down" && (
                        <div className="flex items-center gap-1 text-error text-sm">
                          <TrendingDown className="w-4 h-4" />
                          {stat.change}
                        </div>
                      )}
                      {stat.trend === "neutral" && (
                        <div className="text-text-muted text-sm">{stat.change}</div>
                      )}
                    </div>
                    <h3 className="text-2xl font-bold text-text-primary mb-1">{stat.value}</h3>
                    <p className="text-text-muted text-sm">{stat.title}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Spending Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="lg:col-span-2"
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary">Spending Overview</h3>
                      <p className="text-text-muted text-sm">Monthly subscription spending</p>
                    </div>
                    <Badge variant="outline">6 months</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <div className="h-64 flex items-end justify-between gap-4">
                    {monthlyData.map((data, index) => {
                      const maxSpending = Math.max(...monthlyData.map((d) => d.spending));
                      const height = (data.spending / maxSpending) * 100;

                      return (
                        <div key={data.month} className="flex-1 flex flex-col items-center gap-2">
                          <div
                            className="w-full bg-gradient-to-t from-primary/50 to-primary rounded-t-lg transition-all hover:from-primary/70 hover:to-primary relative group"
                            style={{ height: `${height}%` }}
                          >
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-surface-light px-2 py-1 rounded text-xs text-text-primary opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              ${data.spending.toFixed(2)}
                            </div>
                          </div>
                          <span className="text-text-muted text-xs">{data.month}</span>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Category Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="h-full">
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-primary" />
                    <h3 className="text-lg font-semibold text-text-primary">By Category</h3>
                  </div>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <div className="space-y-4">
                    {categoryBreakdown.map((cat) => (
                      <div key={cat.category}>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-text-primary text-sm">{cat.category}</span>
                          <span className="text-text-muted text-sm">
                            ${cat.amount.toFixed(2)} ({cat.percentage}%)
                          </span>
                        </div>
                        <div className="h-2 bg-surface-light rounded-full overflow-hidden">
                          <div
                            className={`h-full ${cat.color} rounded-full transition-all`}
                            style={{ width: `${cat.percentage}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6 mt-6">
            {/* Upcoming Payments */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      <h3 className="text-lg font-semibold text-text-primary">Upcoming Payments</h3>
                    </div>
                    <Badge variant="outline">{upcomingPayments.length} due</Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6 pt-0">
                  <div className="space-y-3">
                    {upcomingPayments.map((payment, index) => (
                      <div
                        key={payment.service}
                        className="flex items-center justify-between p-3 bg-surface-light/50 rounded-xl border border-border/30"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Repeat className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-text-primary font-medium text-sm">{payment.service}</p>
                            <p className="text-text-muted text-xs">{payment.date}</p>
                          </div>
                        </div>
                        <span className="text-text-primary font-medium">
                          ${payment.amount.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Savings Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Card className="h-full bg-gradient-to-br from-primary/5 to-secondary/5 border-primary/20">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h3 className="text-lg font-semibold text-text-primary mb-1">
                        Savings with ChainPe
                      </h3>
                      <p className="text-text-muted text-sm">
                        Compared to traditional payment methods
                      </p>
                    </div>
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <TrendingUp className="w-6 h-6 text-primary" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-4 bg-surface/50 rounded-xl">
                      <p className="text-text-muted text-sm mb-1">Transaction Fees Saved</p>
                      <p className="text-2xl font-bold text-success">$24.50</p>
                    </div>
                    <div className="p-4 bg-surface/50 rounded-xl">
                      <p className="text-text-muted text-sm mb-1">Failed Payment Charges</p>
                      <p className="text-2xl font-bold text-success">$0.00</p>
                    </div>
                  </div>

                  <div className="p-4 bg-success/10 rounded-xl border border-success/20">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-success font-medium">Total Savings This Year</p>
                        <p className="text-text-muted text-sm">Using crypto payments</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-2xl font-bold text-success">$124.50</span>
                        <ArrowUpRight className="w-5 h-5 text-success" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Recent Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="mt-6"
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-text-primary">Recent Activity</h3>
                  <a
                    href="/transactions"
                    className="text-primary text-sm hover:underline flex items-center gap-1"
                  >
                    View all
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="space-y-3">
                  {transactions.slice(0, 5).map((tx) => (
                    <div
                      key={tx.id}
                      className="flex items-center justify-between p-3 hover:bg-surface-light/50 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            tx.type === "payment"
                              ? "bg-primary/10"
                              : tx.type === "escrow_fund" || tx.type === "topup"
                              ? "bg-success/10"
                              : tx.type === "refund"
                              ? "bg-success/10"
                              : "bg-warning/10"
                          }`}
                        >
                          {tx.type === "payment" ? (
                            <CreditCard className="w-5 h-5 text-primary" />
                          ) : tx.type === "refund" ? (
                            <Wallet className="w-5 h-5 text-success" />
                          ) : (
                            <Wallet
                              className={`w-5 h-5 ${
                                tx.type === "escrow_fund" || tx.type === "topup" ? "text-success" : "text-warning"
                              }`}
                            />
                          )}
                        </div>
                        <div>
                          <p className="text-text-primary font-medium text-sm">{tx.description || tx.service?.name || 'Transaction'}</p>
                          <p className="text-text-muted text-xs">
                            {new Date(tx.timestamp).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p
                          className={`font-medium ${
                            tx.type === "refund" ? "text-success" : "text-text-primary"
                          }`}
                        >
                          {tx.type === "refund" ? "+" : "-"}${tx.amount.toFixed(2)}
                        </p>
                        <Badge
                          variant={
                            tx.status === "success"
                              ? "default"
                              : tx.status === "pending"
                              ? "secondary"
                              : "outline"
                          }
                          className="text-xs"
                        >
                          {tx.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>
      </div>

      <Footer />
    </main>
  );
}
