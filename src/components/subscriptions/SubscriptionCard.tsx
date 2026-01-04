'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MoreVertical,
  ExternalLink,
  Wallet,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal, ModalContent, ModalFooter } from '@/components/ui/Modal';
import { Subscription } from '@/types';
import { formatCurrency, formatRelativeTime, formatToken, truncateAddress } from '@/lib/utils';
import { showToast } from '@/stores/toastStore';

interface SubscriptionCardProps {
  subscription: Subscription;
  onCancel?: (id: string) => void;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onTopUp?: (id: string) => void;
}

export function SubscriptionCard({
  subscription,
  onCancel,
  onPause,
  onResume,
  onTopUp,
}: SubscriptionCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const service = subscription.service;
  const isLowBalance = subscription.escrowBalance < subscription.paymentAmount * 2;

  const handleCancel = async () => {
    setIsCancelling(true);
    // Simulate cancellation
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsCancelling(false);
    setShowCancelModal(false);
    showToast.success(
      'Subscription Cancelled',
      `Your ${service?.name} subscription has been cancelled. Refund of ${formatToken(subscription.escrowBalance, subscription.token)} is on its way.`
    );
    onCancel?.(subscription.id);
  };

  const statusVariants = {
    active: { variant: 'success' as const, label: 'Active' },
    cancelled: { variant: 'error' as const, label: 'Cancelled' },
    paused: { variant: 'warning' as const, label: 'Paused' },
    insufficient_funds: { variant: 'error' as const, label: 'Insufficient Funds' },
  };

  const status = statusVariants[subscription.status];

  return (
    <>
      <Card variant="interactive" className="relative">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-surface-elevated rounded-xl flex items-center justify-center">
              <span className="font-heading font-bold text-lg text-primary">
                {service?.name.charAt(0) || 'S'}
              </span>
            </div>
            <div>
              <h3 className="font-semibold text-text-primary">
                {service?.name || 'Unknown Service'}
              </h3>
              <p className="text-tiny text-text-tertiary capitalize">
                {service?.category || 'service'}
              </p>
            </div>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1.5 rounded-lg hover:bg-surface-elevated transition-colors text-text-tertiary hover:text-text-primary"
            >
              <MoreVertical className="h-4 w-4" />
            </button>
            
            {showMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute right-0 top-full mt-1 w-40 bg-surface border border-border rounded-lg shadow-card-hover overflow-hidden z-10"
              >
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onTopUp?.(subscription.id);
                  }}
                  className="w-full px-3 py-2 text-left text-small text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
                >
                  Top Up Escrow
                </button>
                {subscription.status === 'active' && (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onPause?.(subscription.id);
                      showToast.success('Subscription Paused', `Your ${service?.name} subscription has been paused.`);
                    }}
                    className="w-full px-3 py-2 text-left text-small text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
                  >
                    Pause Subscription
                  </button>
                )}
                {subscription.status === 'paused' && (
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onResume?.(subscription.id);
                      showToast.success('Subscription Resumed', `Your ${service?.name} subscription has been resumed.`);
                    }}
                    className="w-full px-3 py-2 text-left text-small text-success hover:bg-success/10 transition-colors"
                  >
                    Resume Subscription
                  </button>
                )}
                <a
                  href={`https://solscan.io/account/${subscription.subscriptionPubkey}?cluster=devnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 w-full px-3 py-2 text-left text-small text-text-secondary hover:text-text-primary hover:bg-surface-elevated transition-colors"
                >
                  View on Solscan
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    setShowCancelModal(true);
                  }}
                  className="w-full px-3 py-2 text-left text-small text-error hover:bg-error/10 transition-colors"
                >
                  Cancel Subscription
                </button>
              </motion.div>
            )}
          </div>
        </div>

        {/* Amount */}
        <div className="mb-4">
          <p className="font-mono text-2xl font-bold text-text-primary">
            {formatToken(subscription.paymentAmount, subscription.token)}
          </p>
          <p className="text-small text-text-secondary">
            per {subscription.billingInterval === 'weekly' ? 'week' : 'month'}
          </p>
        </div>

        {/* Next Payment */}
        <div className="flex items-center gap-2 mb-4 text-small">
          <Calendar className="h-4 w-4 text-text-tertiary" />
          <span className="text-text-secondary">
            Next payment {formatRelativeTime(subscription.nextPaymentDate)}
          </span>
        </div>

        {/* Escrow Balance */}
        <div className="flex items-center justify-between p-3 bg-surface-elevated rounded-lg mb-4">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-text-tertiary" />
            <span className="text-small text-text-secondary">Escrow Balance</span>
          </div>
          <span className={`font-mono text-small ${isLowBalance ? 'text-warning' : 'text-text-primary'}`}>
            {formatToken(subscription.escrowBalance, subscription.token)}
          </span>
        </div>

        {/* Low Balance Warning */}
        {isLowBalance && (
          <div className="flex items-center gap-2 p-2 bg-warning/10 rounded-lg mb-4">
            <AlertCircle className="h-4 w-4 text-warning" />
            <span className="text-tiny text-warning">Low balance - top up recommended</span>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          <Badge variant={status.variant} dot>
            {status.label}
          </Badge>
          <span className="text-tiny text-text-tertiary">
            {subscription.totalPayments} payments made
          </span>
        </div>
      </Card>

      {/* Cancel Modal */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Cancel Subscription"
        description={`Are you sure you want to cancel your ${service?.name} subscription?`}
      >
        <ModalContent>
          <div className="space-y-4">
            <div className="p-4 bg-surface-elevated rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-small text-text-secondary">Refund Amount</span>
                <span className="font-mono font-semibold text-success">
                  {formatToken(subscription.escrowBalance, subscription.token)}
                </span>
              </div>
              <p className="text-tiny text-text-tertiary">
                Your remaining escrow balance will be refunded to your wallet immediately.
              </p>
            </div>
            <p className="text-small text-text-secondary">
              This action cannot be undone. You can always create a new subscription later.
            </p>
          </div>
        </ModalContent>
        <ModalFooter>
          <Button variant="ghost" onClick={() => setShowCancelModal(false)}>
            Keep Subscription
          </Button>
          <Button
            variant="danger"
            onClick={handleCancel}
            loading={isCancelling}
          >
            Cancel & Refund
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
}
