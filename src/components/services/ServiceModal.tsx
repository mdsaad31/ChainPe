'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Modal, ModalContent, ModalFooter } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Select } from '@/components/ui/Select';
import { Service, ServicePlan, TokenType } from '@/types';
import { formatCurrency, formatToken } from '@/lib/utils';
import { TOKEN_PRICES } from '@/stores/dataStore';
import { showToast } from '@/stores/toastStore';
import {
  Check,
  ExternalLink,
  Wallet,
  Calendar,
  Lock,
  Sparkles,
  ArrowRight,
} from 'lucide-react';

interface ServiceModalProps {
  service: Service | null;
  isOpen: boolean;
  onClose: () => void;
  onSubscribe?: (serviceId: string, planId: string, escrowMonths: number, token: TokenType) => Promise<unknown>;
}

const escrowOptions = [
  { value: '1', label: '1 month' },
  { value: '3', label: '3 months (recommended)' },
  { value: '6', label: '6 months' },
  { value: '12', label: '12 months' },
];

export function ServiceModal({ service, isOpen, onClose, onSubscribe }: ServiceModalProps) {
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<ServicePlan | null>(null);
  const [selectedToken, setSelectedToken] = useState<TokenType>('USDC');
  const [escrowMonths, setEscrowMonths] = useState('3');
  const [step, setStep] = useState<'plan' | 'configure' | 'success'>('plan');
  const [isCreating, setIsCreating] = useState(false);

  if (!service) return null;

  const handleSelectPlan = (plan: ServicePlan) => {
    setSelectedPlan(plan);
    setStep('configure');
  };

  const handleBack = () => {
    if (step === 'configure') {
      setStep('plan');
      setSelectedPlan(null);
    }
  };

  const calculateTotal = () => {
    if (!selectedPlan) return 0;
    return selectedPlan.price * parseInt(escrowMonths);
  };

  const calculateTokenAmount = () => {
    const total = calculateTotal();
    if (selectedToken === 'SOL') {
      return total / TOKEN_PRICES.SOL;
    }
    return total;
  };

  const handleCreateSubscription = async () => {
    if (!selectedPlan || !service) return;
    
    setIsCreating(true);
    // Simulate blockchain transaction
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // Create the subscription
    if (onSubscribe) {
      await onSubscribe(
        service.id,
        selectedPlan.id,
        parseInt(escrowMonths),
        selectedToken
      );
    }
    
    setIsCreating(false);
    setStep('success');
  };

  const handleClose = () => {
    setStep('plan');
    setSelectedPlan(null);
    setSelectedToken('USDC');
    setEscrowMonths('3');
    onClose();
  };

  const handleViewDashboard = () => {
    handleClose();
    router.push('/dashboard');
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="lg"
      showCloseButton={step !== 'success'}
    >
      <AnimatePresence mode="wait">
        {step === 'plan' && (
          <motion.div
            key="plan"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            {/* Service Header */}
            <div className="p-6 border-b border-border">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 bg-surface-elevated rounded-2xl flex items-center justify-center">
                  <span className="font-heading font-bold text-3xl text-primary">
                    {service.name.charAt(0)}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h2 className="font-heading text-h3 text-text-primary">
                      {service.name}
                    </h2>
                    <Badge variant="outline" size="sm" className="capitalize">
                      {service.category}
                    </Badge>
                  </div>
                  <p className="text-text-secondary text-small mb-2">
                    {service.description}
                  </p>
                  <a
                    href={service.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary text-small hover:underline"
                  >
                    Visit Website
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>

            {/* Plan Selection */}
            <ModalContent>
              <h3 className="font-heading text-lg text-text-primary mb-4">
                Choose a Plan
              </h3>
              <div className="space-y-3">
                {service.plans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => handleSelectPlan(plan)}
                    className="w-full text-left p-4 border border-border rounded-[12px] hover:border-primary transition-colors group"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-text-primary group-hover:text-primary transition-colors">
                          {plan.name}
                        </h4>
                        <p className="text-small text-text-secondary capitalize">
                          {plan.billingInterval} billing
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-lg font-bold text-text-primary">
                          {formatCurrency(plan.price)}
                        </p>
                        <p className="text-tiny text-text-tertiary">
                          per {plan.billingInterval === 'weekly' ? 'week' : 'month'}
                        </p>
                      </div>
                    </div>
                    <ul className="flex flex-wrap gap-2">
                      {plan.features.map((feature, index) => (
                        <li
                          key={index}
                          className="flex items-center gap-1 text-tiny text-text-secondary"
                        >
                          <Check className="h-3 w-3 text-success" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </button>
                ))}
              </div>
            </ModalContent>
          </motion.div>
        )}

        {step === 'configure' && selectedPlan && (
          <motion.div
            key="configure"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <div className="p-6 border-b border-border">
              <button
                onClick={handleBack}
                className="text-text-secondary hover:text-text-primary text-small mb-2 flex items-center gap-1"
              >
                ← Back to plans
              </button>
              <h2 className="font-heading text-h3 text-text-primary">
                Configure Subscription
              </h2>
              <p className="text-text-secondary text-small">
                {service.name} - {selectedPlan.name}
              </p>
            </div>

            <ModalContent>
              <div className="space-y-6">
                {/* Token Selection */}
                <div>
                  <label className="block text-small font-medium text-text-primary mb-2">
                    Payment Token
                  </label>
                  <div className="flex gap-2">
                    {service.supportedTokens.map((token) => (
                      <button
                        key={token}
                        onClick={() => setSelectedToken(token)}
                        className={`
                          flex-1 py-3 px-4 rounded-[12px] border text-small font-medium transition-all
                          ${selectedToken === token
                            ? 'border-primary bg-primary/10 text-primary'
                            : 'border-border text-text-secondary hover:border-text-tertiary'
                          }
                        `}
                      >
                        {token}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Escrow Duration */}
                <Select
                  label="Fund Escrow For"
                  options={escrowOptions}
                  value={escrowMonths}
                  onChange={(e) => setEscrowMonths(e.target.value)}
                />

                {/* Summary */}
                <div className="p-4 bg-surface-elevated rounded-[12px] space-y-3">
                  <div className="flex items-center justify-between text-small">
                    <span className="text-text-secondary">Plan Price</span>
                    <span className="text-text-primary">
                      {formatCurrency(selectedPlan.price)} / {selectedPlan.billingInterval === 'weekly' ? 'week' : 'month'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-small">
                    <span className="text-text-secondary">Escrow Duration</span>
                    <span className="text-text-primary">{escrowMonths} months</span>
                  </div>
                  <div className="border-t border-border pt-3 flex items-center justify-between">
                    <span className="font-medium text-text-primary">Total to Lock</span>
                    <div className="text-right">
                      <p className="font-mono font-bold text-lg text-primary">
                        {formatToken(calculateTokenAmount(), selectedToken, selectedToken === 'SOL' ? 4 : 2)}
                      </p>
                      {selectedToken === 'SOL' && (
                        <p className="text-tiny text-text-tertiary">
                          ≈ {formatCurrency(calculateTotal())}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Info */}
                <div className="flex items-start gap-3 p-3 bg-primary/5 rounded-lg">
                  <Lock className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                  <p className="text-tiny text-text-secondary">
                    Your funds will be locked in a smart contract escrow. You can cancel anytime
                    and receive a pro-rata refund of remaining funds.
                  </p>
                </div>
              </div>
            </ModalContent>

            <ModalFooter>
              <Button variant="ghost" onClick={handleBack}>
                Back
              </Button>
              <Button
                onClick={handleCreateSubscription}
                loading={isCreating}
                leftIcon={<Wallet className="h-4 w-4" />}
              >
                {isCreating ? 'Creating Subscription...' : 'Create Subscription'}
              </Button>
            </ModalFooter>
          </motion.div>
        )}

        {step === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-8"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.1 }}
              className="w-20 h-20 mx-auto mb-6 bg-success/20 rounded-full flex items-center justify-center"
            >
              <Sparkles className="h-10 w-10 text-success" />
            </motion.div>
            
            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="font-heading text-h3 text-text-primary mb-2"
            >
              Subscription Created!
            </motion.h2>
            
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-text-secondary mb-6"
            >
              Your {service.name} subscription is now active. Payments will be processed automatically.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="p-4 bg-surface-elevated rounded-[12px] mb-6 text-left"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-small text-text-secondary">First Payment</span>
                <span className="font-mono text-small text-text-primary">
                  {formatToken(selectedPlan?.price || 0, selectedToken)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-small text-text-secondary">Next Payment</span>
                <span className="text-small text-text-primary">
                  {selectedPlan?.billingInterval === 'weekly' ? 'in 7 days' : 'in 30 days'}
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Button
                onClick={handleViewDashboard}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="w-full"
              >
                View Dashboard
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
