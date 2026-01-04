import { useMemo } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { PublicKey, Transaction } from "@solana/web3.js";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ChainpeProgram, TOKEN_MINTS, BILLING_INTERVALS } from "@/lib/solana/program";
import { useToastStore } from "@/stores/toastStore";

/**
 * Hook to get the Chainpe program instance
 */
export function useChainpeProgram() {
  const { connection } = useConnection();
  const { publicKey, signTransaction } = useWallet();

  return useMemo(() => {
    return new ChainpeProgram(
      connection,
      publicKey,
      signTransaction as ((tx: Transaction) => Promise<Transaction>) | undefined
    );
  }, [connection, publicKey, signTransaction]);
}

/**
 * Hook to create a new subscription
 */
export function useCreateSubscription() {
  const program = useChainpeProgram();
  const queryClient = useQueryClient();
  const { publicKey } = useWallet();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({
      serviceId,
      serviceProvider,
      paymentAmount,
      billingInterval,
      escrowMonths,
      tokenType,
    }: {
      serviceId: string;
      serviceProvider: string;
      paymentAmount: number;
      billingInterval: "weekly" | "monthly" | "quarterly" | "yearly";
      escrowMonths: number;
      tokenType: "USDC" | "SOL" | "USDT";
    }) => {
      if (!program.publicKey) throw new Error("Wallet not connected");

      const intervalSeconds = BILLING_INTERVALS[billingInterval.toUpperCase() as keyof typeof BILLING_INTERVALS];
      const escrowAmount = paymentAmount * escrowMonths;
      const tokenMint = TOKEN_MINTS[tokenType];

      const tx = await program.initializeSubscription(
        serviceId,
        new PublicKey(serviceProvider),
        paymentAmount * 1000000, // Convert to smallest unit (6 decimals)
        intervalSeconds,
        escrowAmount * 1000000,
        tokenMint
      );

      return tx;
    },
    onSuccess: (tx) => {
      addToast({
        type: "success",
        title: "Subscription Created",
        message: `Transaction: ${tx.slice(0, 8)}...`,
      });
      queryClient.invalidateQueries({ queryKey: ["subscriptions", publicKey?.toBase58()] });
    },
    onError: (error: Error) => {
      addToast({
        type: "error",
        title: "Failed to Create Subscription",
        message: error.message,
      });
    },
  });
}

/**
 * Hook to cancel a subscription
 */
export function useCancelSubscription() {
  const program = useChainpeProgram();
  const queryClient = useQueryClient();
  const { publicKey } = useWallet();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({
      serviceId,
      tokenType,
    }: {
      serviceId: string;
      tokenType: "USDC" | "SOL" | "USDT";
    }) => {
      if (!program.publicKey) throw new Error("Wallet not connected");

      const tokenMint = TOKEN_MINTS[tokenType];
      const tx = await program.cancelSubscription(serviceId, tokenMint);
      return tx;
    },
    onSuccess: () => {
      addToast({
        type: "success",
        title: "Subscription Cancelled",
        message: "Your remaining escrow has been refunded.",
      });
      queryClient.invalidateQueries({ queryKey: ["subscriptions", publicKey?.toBase58()] });
    },
    onError: (error: Error) => {
      addToast({
        type: "error",
        title: "Failed to Cancel Subscription",
        message: error.message,
      });
    },
  });
}

/**
 * Hook to fund escrow
 */
export function useFundEscrow() {
  const program = useChainpeProgram();
  const queryClient = useQueryClient();
  const { publicKey } = useWallet();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({
      serviceId,
      amount,
      tokenType,
    }: {
      serviceId: string;
      amount: number;
      tokenType: "USDC" | "SOL" | "USDT";
    }) => {
      if (!program.publicKey) throw new Error("Wallet not connected");

      const tokenMint = TOKEN_MINTS[tokenType];
      const tx = await program.fundEscrow(serviceId, amount * 1000000, tokenMint);
      return tx;
    },
    onSuccess: () => {
      addToast({
        type: "success",
        title: "Escrow Funded",
        message: "Your escrow balance has been topped up.",
      });
      queryClient.invalidateQueries({ queryKey: ["subscriptions", publicKey?.toBase58()] });
    },
    onError: (error: Error) => {
      addToast({
        type: "error",
        title: "Failed to Fund Escrow",
        message: error.message,
      });
    },
  });
}

/**
 * Hook to pause a subscription
 */
export function usePauseSubscription() {
  const program = useChainpeProgram();
  const queryClient = useQueryClient();
  const { publicKey } = useWallet();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({ serviceId }: { serviceId: string }) => {
      if (!program.publicKey) throw new Error("Wallet not connected");
      const tx = await program.pauseSubscription(serviceId);
      return tx;
    },
    onSuccess: () => {
      addToast({
        type: "success",
        title: "Subscription Paused",
        message: "Your subscription has been paused.",
      });
      queryClient.invalidateQueries({ queryKey: ["subscriptions", publicKey?.toBase58()] });
    },
    onError: (error: Error) => {
      addToast({
        type: "error",
        title: "Failed to Pause Subscription",
        message: error.message,
      });
    },
  });
}

/**
 * Hook to resume a subscription
 */
export function useResumeSubscription() {
  const program = useChainpeProgram();
  const queryClient = useQueryClient();
  const { publicKey } = useWallet();
  const { addToast } = useToastStore();

  return useMutation({
    mutationFn: async ({ serviceId }: { serviceId: string }) => {
      if (!program.publicKey) throw new Error("Wallet not connected");
      const tx = await program.resumeSubscription(serviceId);
      return tx;
    },
    onSuccess: () => {
      addToast({
        type: "success",
        title: "Subscription Resumed",
        message: "Your subscription is now active again.",
      });
      queryClient.invalidateQueries({ queryKey: ["subscriptions", publicKey?.toBase58()] });
    },
    onError: (error: Error) => {
      addToast({
        type: "error",
        title: "Failed to Resume Subscription",
        message: error.message,
      });
    },
  });
}

// Re-export for convenience
export { TOKEN_MINTS, BILLING_INTERVALS };
