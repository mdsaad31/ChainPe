'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Grid3X3,
  History,
  Menu,
  X,
  Wallet,
  LogOut,
  Play,
} from 'lucide-react';
import { cn, truncateAddress } from '@/lib/utils';
import { useState } from 'react';
import { useDemoStore, DEMO_WALLET_ADDRESS } from '@/stores/demoStore';

const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/services', label: 'Services', icon: Grid3X3 },
  { href: '/transactions', label: 'Transactions', icon: History },
];

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { connected, publicKey, disconnect } = useWallet();
  const { isDemoMode, disableDemoMode } = useDemoStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);

  const isLandingPage = pathname === '/';
  const isConnectedOrDemo = connected || isDemoMode;
  const walletAddress = isDemoMode ? DEMO_WALLET_ADDRESS : publicKey?.toBase58() || '';

  const handleExitDemo = () => {
    disableDemoMode();
    setWalletMenuOpen(false);
    router.push('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
              <span className="font-heading font-bold text-background text-lg">C</span>
            </div>
            <span className="font-heading font-bold text-xl text-text-primary">
              ChainPe
            </span>
            {isDemoMode && (
              <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-warning/20 text-warning rounded-full border border-warning/30">
                Demo Mode
              </span>
            )}
          </Link>

          {/* Desktop Navigation */}
          {!isLandingPage && isConnectedOrDemo && (
            <div className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'flex items-center gap-2 px-4 py-2 rounded-lg text-small font-medium transition-colors',
                      isActive
                        ? 'text-primary bg-primary/10'
                        : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                    )}
                  >
                    <link.icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          )}

          {/* Right Side */}
          <div className="flex items-center gap-3">
            {isConnectedOrDemo ? (
              <div className="relative">
                <button
                  onClick={() => setWalletMenuOpen(!walletMenuOpen)}
                  className={cn(
                    "flex items-center gap-2 px-4 py-2 border rounded-full transition-colors",
                    isDemoMode 
                      ? "bg-warning/10 border-warning/30 hover:border-warning"
                      : "bg-surface-elevated border-border hover:border-primary"
                  )}
                >
                  {isDemoMode ? (
                    <Play className="h-4 w-4 text-warning" />
                  ) : (
                    <Wallet className="h-4 w-4 text-primary" />
                  )}
                  <span className="font-mono text-small text-text-primary">
                    {truncateAddress(walletAddress)}
                  </span>
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    isDemoMode ? "bg-warning" : "bg-success"
                  )} />
                </button>

                {/* Wallet Dropdown */}
                {walletMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-56 bg-surface border border-border rounded-[12px] shadow-card-hover overflow-hidden"
                  >
                    <div className="p-4 border-b border-border">
                      <p className="text-tiny text-text-tertiary">
                        {isDemoMode ? 'Demo Account' : 'Connected Wallet'}
                      </p>
                      <p className="font-mono text-small text-text-primary mt-1">
                        {truncateAddress(walletAddress, 8)}
                      </p>
                      {isDemoMode && (
                        <p className="text-tiny text-warning mt-1">
                          This is a simulated account for demo purposes
                        </p>
                      )}
                    </div>
                    <div className="p-2">
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(walletAddress);
                          setWalletMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left text-small text-text-secondary hover:text-text-primary hover:bg-surface-elevated rounded-lg transition-colors"
                      >
                        Copy Address
                      </button>
                      {!isDemoMode && (
                        <a
                          href={`https://solscan.io/account/${walletAddress}?cluster=devnet`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block w-full px-3 py-2 text-left text-small text-text-secondary hover:text-text-primary hover:bg-surface-elevated rounded-lg transition-colors"
                        >
                          View on Solscan
                        </a>
                      )}
                      <button
                        onClick={isDemoMode ? handleExitDemo : () => {
                          disconnect();
                          setWalletMenuOpen(false);
                        }}
                        className="w-full px-3 py-2 text-left text-small text-error hover:bg-error/10 rounded-lg transition-colors flex items-center gap-2"
                      >
                        <LogOut className="h-4 w-4" />
                        {isDemoMode ? 'Exit Demo' : 'Disconnect'}
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>
            ) : (
              <WalletMultiButton className="!bg-gradient-to-r !from-primary !to-primary-600 !text-background !rounded-[12px] !font-semibold !h-10 !px-6" />
            )}

            {/* Mobile Menu Button */}
            {!isLandingPage && isConnectedOrDemo && (
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-text-secondary hover:text-text-primary transition-colors"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && !isLandingPage && isConnectedOrDemo && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden bg-surface border-t border-border"
        >
          <div className="px-4 py-3 space-y-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-4 py-3 rounded-lg text-body font-medium transition-colors',
                    isActive
                      ? 'text-primary bg-primary/10'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-elevated'
                  )}
                >
                  <link.icon className="h-5 w-5" />
                  {link.label}
                </Link>
              );
            })}
            {isDemoMode && (
              <button
                onClick={handleExitDemo}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-body font-medium text-error hover:bg-error/10 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                Exit Demo
              </button>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
}
