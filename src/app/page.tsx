'use client';

import { motion } from 'framer-motion';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import {
  Wallet,
  Grid3X3,
  Calendar,
  Shield,
  Code,
  Lock,
  ArrowRight,
  Play,
  Check,
  ExternalLink,
  Zap,
  Users,
  TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MOCK_SERVICES } from '@/lib/mockData';
import { useDemoStore } from '@/stores/demoStore';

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
    transition: {
      duration: 0.5,
      ease: 'easeOut',
    },
  },
};

const steps = [
  {
    icon: Wallet,
    title: 'Connect Wallet',
    description: 'Connect your Solana wallet in seconds. No email or password required.',
    color: 'from-primary to-primary-600',
  },
  {
    icon: Grid3X3,
    title: 'Choose Service',
    description: 'Select from hundreds of supported services like Netflix, Spotify, and more.',
    color: 'from-secondary to-secondary-600',
  },
  {
    icon: Calendar,
    title: 'Set & Forget',
    description: 'Automated payments with full control. Cancel anytime with instant refunds.',
    color: 'from-success to-emerald-600',
  },
];

const features = [
  {
    icon: Shield,
    title: '100% On-Chain',
    description: 'All subscriptions and payments are secured by Solana smart contracts.',
  },
  {
    icon: Lock,
    title: 'User Controlled',
    description: 'Your funds, your keys. Cancel anytime and get instant refunds.',
  },
  {
    icon: Code,
    title: 'Open Source',
    description: 'Fully audited smart contracts. Verify everything on-chain.',
  },
];

const stats = [
  { value: '$2.5M+', label: 'Total Value Locked' },
  { value: '15K+', label: 'Active Subscriptions' },
  { value: '<1s', label: 'Payment Speed' },
  { value: '0%', label: 'Failure Rate' },
];

export default function HomePage() {
  const { connected } = useWallet();
  const router = useRouter();
  const { enableDemoMode, isDemoMode } = useDemoStore();

  const handleViewDemo = () => {
    enableDemoMode();
    router.push('/dashboard');
  };

  useEffect(() => {
    if (connected && !isDemoMode) {
      router.push('/dashboard');
    }
  }, [connected, isDemoMode, router]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
          {/* Background Mesh */}
          <div className="absolute inset-0 bg-mesh opacity-50" />
          
          {/* Animated Gradient Orbs */}
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-secondary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="relative max-w-5xl mx-auto text-center"
          >
            <motion.div variants={itemVariants}>
              <Badge variant="primary" size="lg" className="mb-6">
                <Zap className="h-3 w-3 mr-1" />
                Powered by Solana
              </Badge>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-text-primary mb-6"
            >
              Pay for anything,{' '}
              <span className="text-gradient">with crypto</span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="text-text-secondary text-lg sm:text-xl max-w-2xl mx-auto mb-10"
            >
              Subscribe to your favorite services using SOL, USDC, or any SPL token. 
              Smart contract-powered recurring payments with full control.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <WalletMultiButton className="!bg-gradient-to-r !from-primary !to-primary-600 !text-background !rounded-[12px] !font-semibold !h-14 !px-8 !text-lg hover:!brightness-110 hover:!shadow-glow" />
              <Button
                variant="outline"
                size="lg"
                leftIcon={<Play className="h-4 w-4" />}
                onClick={handleViewDemo}
              >
                View Demo
              </Button>
            </motion.div>

            {/* Floating Cards Animation */}
            <motion.div
              variants={itemVariants}
              className="relative mt-20 hidden lg:block"
            >
              <div className="absolute left-0 top-0 transform -rotate-6 hover:rotate-0 transition-transform duration-300">
                <Card variant="elevated" className="w-72 p-4 bg-surface/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center text-red-500 font-bold">N</div>
                    <div>
                      <p className="font-semibold text-text-primary">Netflix</p>
                      <p className="text-tiny text-text-tertiary">Premium Monthly</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg text-text-primary">22.99 USDC</span>
                    <Badge variant="success" dot>Active</Badge>
                  </div>
                </Card>
              </div>
              
              <div className="absolute right-0 top-10 transform rotate-6 hover:rotate-0 transition-transform duration-300">
                <Card variant="elevated" className="w-72 p-4 bg-surface/80 backdrop-blur-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center text-green-500 font-bold">S</div>
                    <div>
                      <p className="font-semibold text-text-primary">Spotify</p>
                      <p className="text-tiny text-text-tertiary">Individual Plan</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-lg text-text-primary">10.99 USDC</span>
                    <Badge variant="success" dot>Active</Badge>
                  </div>
                </Card>
              </div>
            </motion.div>
          </motion.div>
        </section>

        {/* Stats Section */}
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-y border-border bg-surface/50">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="text-center"
                >
                  <p className="font-heading text-3xl sm:text-4xl font-bold text-gradient mb-1">
                    {stat.value}
                  </p>
                  <p className="text-text-secondary text-small">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <Badge variant="secondary" className="mb-4">How It Works</Badge>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4">
                Start in three simple steps
              </h2>
              <p className="text-text-secondary text-lg max-w-2xl mx-auto">
                No bank account needed. Just your Solana wallet and crypto.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {steps.map((step, index) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.15 }}
                >
                  <Card variant="interactive" className="h-full text-center">
                    <div
                      className={`w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br ${step.color} flex items-center justify-center`}
                    >
                      <step.icon className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="font-heading text-xl font-semibold text-text-primary mb-3">
                      {step.title}
                    </h3>
                    <p className="text-text-secondary">{step.description}</p>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Services Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-surface/30">
          <div className="max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <Badge variant="primary" className="mb-4">Supported Services</Badge>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4">
                Pay for your favorite services
              </h2>
              <p className="text-text-secondary text-lg max-w-2xl mx-auto">
                From streaming to productivity tools, we support hundreds of services.
              </p>
            </motion.div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {MOCK_SERVICES.slice(0, 8).map((service, index) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card
                    variant="interactive"
                    padding="md"
                    className="flex items-center gap-4 cursor-pointer"
                  >
                    <div className="w-12 h-12 bg-surface-elevated rounded-xl flex items-center justify-center">
                      <span className="font-heading font-bold text-lg text-primary">
                        {service.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <p className="font-semibold text-text-primary">{service.name}</p>
                      <p className="text-tiny text-text-tertiary capitalize">
                        {service.category}
                      </p>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mt-8"
            >
              <Button variant="ghost" rightIcon={<ArrowRight className="h-4 w-4" />}>
                View All Services
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <Badge variant="secondary" className="mb-4">Security & Trust</Badge>
              <h2 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4">
                Built for transparency
              </h2>
              <p className="text-text-secondary text-lg max-w-2xl mx-auto">
                Your security is our priority. Everything is verifiable on-chain.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card variant="default" className="h-full">
                    <feature.icon className="h-10 w-10 text-primary mb-4" />
                    <h3 className="font-heading text-lg font-semibold text-text-primary mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-text-secondary text-small">
                      {feature.description}
                    </p>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Contract Address */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-12 text-center"
            >
              <Card variant="elevated" className="inline-block">
                <div className="flex items-center gap-4">
                  <div className="text-left">
                    <p className="text-tiny text-text-tertiary mb-1">Smart Contract Address</p>
                    <p className="font-mono text-small text-text-primary">
                      ChPe111111111111111111111111111111111111111
                    </p>
                  </div>
                  <Button variant="ghost" size="icon">
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <Card
              variant="elevated"
              padding="lg"
              className="text-center bg-gradient-to-br from-surface to-surface-elevated relative overflow-hidden"
            >
              {/* Background decoration */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl" />
              
              <div className="relative">
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4">
                  Ready to go crypto-native?
                </h2>
                <p className="text-text-secondary text-lg max-w-xl mx-auto mb-8">
                  Join thousands of users already paying for subscriptions with crypto. 
                  No bank account required.
                </p>
                <WalletMultiButton className="!bg-gradient-to-r !from-primary !to-primary-600 !text-background !rounded-[12px] !font-semibold !h-14 !px-8 !text-lg hover:!brightness-110 hover:!shadow-glow" />
              </div>
            </Card>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
