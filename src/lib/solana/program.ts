import {
  Connection,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
  SYSVAR_RENT_PUBKEY,
} from "@solana/web3.js";
import {
  TOKEN_PROGRAM_ID,
  getAssociatedTokenAddress,
} from "@solana/spl-token";

// Program ID - should match the one in lib.rs and Anchor.toml
export const PROGRAM_ID = new PublicKey("ChPe111111111111111111111111111111111111111");

// Token mints for supported tokens (Devnet addresses - replace with mainnet addresses for production)
export const TOKEN_MINTS = {
  USDC: new PublicKey("4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU"), // Devnet USDC
  SOL: new PublicKey("So11111111111111111111111111111111111111112"), // Wrapped SOL
  USDT: new PublicKey("Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB"), // Devnet USDT
};

// Billing intervals in seconds
export const BILLING_INTERVALS = {
  WEEKLY: 7 * 24 * 60 * 60,
  MONTHLY: 30 * 24 * 60 * 60,
  QUARTERLY: 90 * 24 * 60 * 60,
  YEARLY: 365 * 24 * 60 * 60,
};

export interface SubscriptionAccountData {
  subscriber: PublicKey;
  serviceProvider: PublicKey;
  serviceId: string;
  paymentAmount: bigint;
  billingInterval: bigint;
  nextExecution: bigint;
  escrowBalance: bigint;
  totalPaymentsMade: number;
  status: "active" | "cancelled" | "paused" | "insufficientFunds";
  createdAt: bigint;
  bump: number;
}

// Instruction discriminators (first 8 bytes of sha256 hash of instruction name)
const INSTRUCTION_DISCRIMINATORS = {
  initializeSubscription: Buffer.from([175, 175, 109, 31, 13, 152, 155, 237]),
  executeBillingCycle: Buffer.from([95, 118, 230, 29, 68, 102, 30, 249]),
  cancelSubscription: Buffer.from([103, 0, 104, 167, 163, 220, 50, 48]),
  fundEscrow: Buffer.from([200, 156, 93, 233, 73, 44, 227, 163]),
  pauseSubscription: Buffer.from([173, 207, 37, 52, 166, 66, 161, 33]),
  resumeSubscription: Buffer.from([23, 189, 213, 102, 164, 22, 199, 249]),
};

export class ChainpeProgram {
  connection: Connection;
  publicKey: PublicKey | null;
  signTransaction: ((tx: Transaction) => Promise<Transaction>) | undefined;

  constructor(
    connection: Connection,
    publicKey: PublicKey | null,
    signTransaction?: (tx: Transaction) => Promise<Transaction>
  ) {
    this.connection = connection;
    this.publicKey = publicKey;
    this.signTransaction = signTransaction;
  }

  /**
   * Derive the subscription PDA
   */
  findSubscriptionAddress(subscriber: PublicKey, serviceId: string): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("subscription"), subscriber.toBuffer(), Buffer.from(serviceId)],
      PROGRAM_ID
    );
  }

  /**
   * Derive the escrow token account PDA
   */
  findEscrowAddress(subscriptionPda: PublicKey): [PublicKey, number] {
    return PublicKey.findProgramAddressSync(
      [Buffer.from("escrow"), subscriptionPda.toBuffer()],
      PROGRAM_ID
    );
  }

  /**
   * Create initialize subscription instruction
   */
  createInitializeSubscriptionInstruction(
    subscriber: PublicKey,
    serviceProvider: PublicKey,
    subscription: PublicKey,
    escrowTokenAccount: PublicKey,
    subscriberTokenAccount: PublicKey,
    mint: PublicKey,
    serviceId: string,
    paymentAmount: bigint,
    billingInterval: bigint,
    escrowAmount: bigint
  ): TransactionInstruction {
    // Encode instruction data
    const serviceIdBytes = Buffer.from(serviceId);
    const data = Buffer.alloc(8 + 4 + serviceIdBytes.length + 8 + 8 + 8);
    let offset = 0;

    // Discriminator
    INSTRUCTION_DISCRIMINATORS.initializeSubscription.copy(data, offset);
    offset += 8;

    // Service ID (string with length prefix)
    data.writeUInt32LE(serviceIdBytes.length, offset);
    offset += 4;
    serviceIdBytes.copy(data, offset);
    offset += serviceIdBytes.length;

    // Payment amount (u64)
    data.writeBigUInt64LE(paymentAmount, offset);
    offset += 8;

    // Billing interval (i64)
    data.writeBigInt64LE(billingInterval, offset);
    offset += 8;

    // Escrow amount (u64)
    data.writeBigUInt64LE(escrowAmount, offset);

    return new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: subscriber, isSigner: true, isWritable: true },
        { pubkey: serviceProvider, isSigner: false, isWritable: false },
        { pubkey: subscription, isSigner: false, isWritable: true },
        { pubkey: escrowTokenAccount, isSigner: false, isWritable: true },
        { pubkey: subscriberTokenAccount, isSigner: false, isWritable: true },
        { pubkey: mint, isSigner: false, isWritable: false },
        { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
        { pubkey: SystemProgram.programId, isSigner: false, isWritable: false },
        { pubkey: SYSVAR_RENT_PUBKEY, isSigner: false, isWritable: false },
      ],
      data,
    });
  }

  /**
   * Initialize a new subscription
   */
  async initializeSubscription(
    serviceId: string,
    serviceProvider: PublicKey,
    paymentAmount: number,
    billingInterval: number,
    escrowAmount: number,
    tokenMint: PublicKey
  ): Promise<string> {
    if (!this.publicKey || !this.signTransaction) {
      throw new Error("Wallet not connected");
    }

    const [subscriptionPda] = this.findSubscriptionAddress(this.publicKey, serviceId);
    const [escrowPda] = this.findEscrowAddress(subscriptionPda);
    const subscriberTokenAccount = await getAssociatedTokenAddress(tokenMint, this.publicKey);

    const instruction = this.createInitializeSubscriptionInstruction(
      this.publicKey,
      serviceProvider,
      subscriptionPda,
      escrowPda,
      subscriberTokenAccount,
      tokenMint,
      serviceId,
      BigInt(paymentAmount),
      BigInt(billingInterval),
      BigInt(escrowAmount)
    );

    const transaction = new Transaction().add(instruction);
    transaction.recentBlockhash = (await this.connection.getLatestBlockhash()).blockhash;
    transaction.feePayer = this.publicKey;

    const signedTx = await this.signTransaction(transaction);
    const txId = await this.connection.sendRawTransaction(signedTx.serialize());
    await this.connection.confirmTransaction(txId, "confirmed");

    return txId;
  }

  /**
   * Cancel a subscription
   */
  async cancelSubscription(serviceId: string, tokenMint: PublicKey): Promise<string> {
    if (!this.publicKey || !this.signTransaction) {
      throw new Error("Wallet not connected");
    }

    const [subscriptionPda] = this.findSubscriptionAddress(this.publicKey, serviceId);
    const [escrowPda] = this.findEscrowAddress(subscriptionPda);
    const subscriberTokenAccount = await getAssociatedTokenAddress(tokenMint, this.publicKey);

    const data = INSTRUCTION_DISCRIMINATORS.cancelSubscription;

    const instruction = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: this.publicKey, isSigner: true, isWritable: true },
        { pubkey: subscriptionPda, isSigner: false, isWritable: true },
        { pubkey: escrowPda, isSigner: false, isWritable: true },
        { pubkey: subscriberTokenAccount, isSigner: false, isWritable: true },
        { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      ],
      data,
    });

    const transaction = new Transaction().add(instruction);
    transaction.recentBlockhash = (await this.connection.getLatestBlockhash()).blockhash;
    transaction.feePayer = this.publicKey;

    const signedTx = await this.signTransaction(transaction);
    const txId = await this.connection.sendRawTransaction(signedTx.serialize());
    await this.connection.confirmTransaction(txId, "confirmed");

    return txId;
  }

  /**
   * Fund escrow with additional tokens
   */
  async fundEscrow(serviceId: string, amount: number, tokenMint: PublicKey): Promise<string> {
    if (!this.publicKey || !this.signTransaction) {
      throw new Error("Wallet not connected");
    }

    const [subscriptionPda] = this.findSubscriptionAddress(this.publicKey, serviceId);
    const [escrowPda] = this.findEscrowAddress(subscriptionPda);
    const subscriberTokenAccount = await getAssociatedTokenAddress(tokenMint, this.publicKey);

    const data = Buffer.alloc(16);
    INSTRUCTION_DISCRIMINATORS.fundEscrow.copy(data, 0);
    data.writeBigUInt64LE(BigInt(amount), 8);

    const instruction = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: this.publicKey, isSigner: true, isWritable: true },
        { pubkey: subscriptionPda, isSigner: false, isWritable: true },
        { pubkey: escrowPda, isSigner: false, isWritable: true },
        { pubkey: subscriberTokenAccount, isSigner: false, isWritable: true },
        { pubkey: TOKEN_PROGRAM_ID, isSigner: false, isWritable: false },
      ],
      data,
    });

    const transaction = new Transaction().add(instruction);
    transaction.recentBlockhash = (await this.connection.getLatestBlockhash()).blockhash;
    transaction.feePayer = this.publicKey;

    const signedTx = await this.signTransaction(transaction);
    const txId = await this.connection.sendRawTransaction(signedTx.serialize());
    await this.connection.confirmTransaction(txId, "confirmed");

    return txId;
  }

  /**
   * Pause a subscription
   */
  async pauseSubscription(serviceId: string): Promise<string> {
    if (!this.publicKey || !this.signTransaction) {
      throw new Error("Wallet not connected");
    }

    const [subscriptionPda] = this.findSubscriptionAddress(this.publicKey, serviceId);

    const instruction = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: this.publicKey, isSigner: true, isWritable: true },
        { pubkey: subscriptionPda, isSigner: false, isWritable: true },
      ],
      data: INSTRUCTION_DISCRIMINATORS.pauseSubscription,
    });

    const transaction = new Transaction().add(instruction);
    transaction.recentBlockhash = (await this.connection.getLatestBlockhash()).blockhash;
    transaction.feePayer = this.publicKey;

    const signedTx = await this.signTransaction(transaction);
    const txId = await this.connection.sendRawTransaction(signedTx.serialize());
    await this.connection.confirmTransaction(txId, "confirmed");

    return txId;
  }

  /**
   * Resume a paused subscription
   */
  async resumeSubscription(serviceId: string): Promise<string> {
    if (!this.publicKey || !this.signTransaction) {
      throw new Error("Wallet not connected");
    }

    const [subscriptionPda] = this.findSubscriptionAddress(this.publicKey, serviceId);

    const instruction = new TransactionInstruction({
      programId: PROGRAM_ID,
      keys: [
        { pubkey: this.publicKey, isSigner: true, isWritable: true },
        { pubkey: subscriptionPda, isSigner: false, isWritable: true },
      ],
      data: INSTRUCTION_DISCRIMINATORS.resumeSubscription,
    });

    const transaction = new Transaction().add(instruction);
    transaction.recentBlockhash = (await this.connection.getLatestBlockhash()).blockhash;
    transaction.feePayer = this.publicKey;

    const signedTx = await this.signTransaction(transaction);
    const txId = await this.connection.sendRawTransaction(signedTx.serialize());
    await this.connection.confirmTransaction(txId, "confirmed");

    return txId;
  }
}

/**
 * Helper function to format token amount
 */
export function formatTokenAmount(amount: bigint, decimals: number = 6): string {
  const divisor = BigInt(10 ** decimals);
  const integerPart = amount / divisor;
  const fractionalPart = amount % divisor;

  const fractionalStr = fractionalPart.toString().padStart(decimals, "0").slice(0, 2);
  return `${integerPart.toString()}.${fractionalStr}`;
}

/**
 * Helper function to parse token amount to smallest unit
 */
export function parseTokenAmount(amount: number, decimals: number = 6): bigint {
  const multiplier = 10 ** decimals;
  return BigInt(Math.floor(amount * multiplier));
}
