use anchor_lang::prelude::*;
use anchor_spl::token::{self, Token, TokenAccount, Transfer};

declare_id!("ChPe111111111111111111111111111111111111111");

#[program]
pub mod chainpe {
    use super::*;

    /// Initialize a new subscription
    /// 
    /// This instruction creates a new subscription account and locks funds in escrow.
    /// The subscription will automatically bill the user at specified intervals.
    pub fn initialize_subscription(
        ctx: Context<InitializeSubscription>,
        service_id: String,
        payment_amount: u64,
        billing_interval: i64,
        escrow_amount: u64,
    ) -> Result<()> {
        require!(service_id.len() <= 32, ErrorCode::ServiceIdTooLong);
        require!(payment_amount > 0, ErrorCode::InvalidPaymentAmount);
        require!(billing_interval > 0, ErrorCode::InvalidBillingInterval);
        require!(escrow_amount >= payment_amount, ErrorCode::InsufficientEscrow);

        let subscription = &mut ctx.accounts.subscription;
        let clock = Clock::get()?;

        subscription.subscriber = ctx.accounts.subscriber.key();
        subscription.service_provider = ctx.accounts.service_provider.key();
        subscription.service_id = service_id.clone();
        subscription.payment_amount = payment_amount;
        subscription.billing_interval = billing_interval;
        subscription.next_execution = clock.unix_timestamp + billing_interval;
        subscription.escrow_balance = escrow_amount;
        subscription.total_payments_made = 0;
        subscription.status = SubscriptionStatus::Active;
        subscription.created_at = clock.unix_timestamp;
        subscription.bump = ctx.bumps.subscription;

        // Transfer tokens to escrow
        let cpi_accounts = Transfer {
            from: ctx.accounts.subscriber_token_account.to_account_info(),
            to: ctx.accounts.escrow_token_account.to_account_info(),
            authority: ctx.accounts.subscriber.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        token::transfer(cpi_ctx, escrow_amount)?;

        emit!(SubscriptionCreated {
            subscription: ctx.accounts.subscription.key(),
            subscriber: ctx.accounts.subscriber.key(),
            service_id,
            payment_amount,
            billing_interval,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Execute a billing cycle payment
    /// 
    /// This instruction is called by an off-chain cron job to process due payments.
    /// It validates the time condition and transfers funds from escrow to the service provider.
    pub fn execute_billing_cycle(ctx: Context<ExecuteBillingCycle>) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;
        let clock = Clock::get()?;

        require!(
            subscription.status == SubscriptionStatus::Active,
            ErrorCode::SubscriptionNotActive
        );
        require!(
            clock.unix_timestamp >= subscription.next_execution,
            ErrorCode::BillingNotDue
        );
        require!(
            subscription.escrow_balance >= subscription.payment_amount,
            ErrorCode::InsufficientEscrowBalance
        );

        // Transfer payment from escrow to service provider
        let seeds = &[
            b"subscription",
            subscription.subscriber.as_ref(),
            subscription.service_id.as_bytes(),
            &[subscription.bump],
        ];
        let signer = &[&seeds[..]];

        let cpi_accounts = Transfer {
            from: ctx.accounts.escrow_token_account.to_account_info(),
            to: ctx.accounts.service_provider_token_account.to_account_info(),
            authority: subscription.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
        token::transfer(cpi_ctx, subscription.payment_amount)?;

        // Update subscription state
        subscription.escrow_balance = subscription
            .escrow_balance
            .checked_sub(subscription.payment_amount)
            .ok_or(ErrorCode::MathOverflow)?;
        subscription.total_payments_made = subscription
            .total_payments_made
            .checked_add(1)
            .ok_or(ErrorCode::MathOverflow)?;
        subscription.next_execution = clock
            .unix_timestamp
            .checked_add(subscription.billing_interval)
            .ok_or(ErrorCode::MathOverflow)?;

        // Check if insufficient funds for next cycle
        if subscription.escrow_balance < subscription.payment_amount {
            subscription.status = SubscriptionStatus::InsufficientFunds;
        }

        emit!(PaymentExecuted {
            subscription: ctx.accounts.subscription.key(),
            amount: subscription.payment_amount,
            payment_number: subscription.total_payments_made,
            next_payment: subscription.next_execution,
            remaining_balance: subscription.escrow_balance,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Cancel a subscription and refund remaining escrow
    /// 
    /// The subscriber can cancel their subscription at any time.
    /// All remaining escrow funds are returned to the subscriber.
    pub fn cancel_subscription(ctx: Context<CancelSubscription>) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;
        let clock = Clock::get()?;

        require!(
            subscription.status != SubscriptionStatus::Cancelled,
            ErrorCode::AlreadyCancelled
        );

        let refund_amount = subscription.escrow_balance;

        if refund_amount > 0 {
            // Transfer remaining escrow back to subscriber
            let seeds = &[
                b"subscription",
                subscription.subscriber.as_ref(),
                subscription.service_id.as_bytes(),
                &[subscription.bump],
            ];
            let signer = &[&seeds[..]];

            let cpi_accounts = Transfer {
                from: ctx.accounts.escrow_token_account.to_account_info(),
                to: ctx.accounts.subscriber_token_account.to_account_info(),
                authority: subscription.to_account_info(),
            };
            let cpi_program = ctx.accounts.token_program.to_account_info();
            let cpi_ctx = CpiContext::new_with_signer(cpi_program, cpi_accounts, signer);
            token::transfer(cpi_ctx, refund_amount)?;
        }

        subscription.escrow_balance = 0;
        subscription.status = SubscriptionStatus::Cancelled;

        emit!(SubscriptionCancelled {
            subscription: ctx.accounts.subscription.key(),
            refund_amount,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }

    /// Top up the escrow balance
    /// 
    /// The subscriber can add more funds to their escrow at any time.
    pub fn fund_escrow(ctx: Context<FundEscrow>, amount: u64) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;

        require!(amount > 0, ErrorCode::InvalidFundAmount);
        require!(
            subscription.status != SubscriptionStatus::Cancelled,
            ErrorCode::SubscriptionCancelled
        );

        // Transfer additional funds to escrow
        let cpi_accounts = Transfer {
            from: ctx.accounts.subscriber_token_account.to_account_info(),
            to: ctx.accounts.escrow_token_account.to_account_info(),
            authority: ctx.accounts.subscriber.to_account_info(),
        };
        let cpi_program = ctx.accounts.token_program.to_account_info();
        let cpi_ctx = CpiContext::new(cpi_program, cpi_accounts);
        token::transfer(cpi_ctx, amount)?;

        subscription.escrow_balance = subscription
            .escrow_balance
            .checked_add(amount)
            .ok_or(ErrorCode::MathOverflow)?;

        // Reactivate if was insufficient funds
        if subscription.status == SubscriptionStatus::InsufficientFunds
            && subscription.escrow_balance >= subscription.payment_amount
        {
            subscription.status = SubscriptionStatus::Active;
        }

        emit!(EscrowFunded {
            subscription: ctx.accounts.subscription.key(),
            amount,
            new_balance: subscription.escrow_balance,
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Pause a subscription
    /// 
    /// The subscriber can pause their subscription to temporarily stop payments.
    pub fn pause_subscription(ctx: Context<PauseSubscription>) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;

        require!(
            subscription.status == SubscriptionStatus::Active,
            ErrorCode::SubscriptionNotActive
        );

        subscription.status = SubscriptionStatus::Paused;

        emit!(SubscriptionPaused {
            subscription: ctx.accounts.subscription.key(),
            timestamp: Clock::get()?.unix_timestamp,
        });

        Ok(())
    }

    /// Resume a paused subscription
    /// 
    /// The subscriber can resume a paused subscription.
    pub fn resume_subscription(ctx: Context<ResumeSubscription>) -> Result<()> {
        let subscription = &mut ctx.accounts.subscription;
        let clock = Clock::get()?;

        require!(
            subscription.status == SubscriptionStatus::Paused,
            ErrorCode::SubscriptionNotPaused
        );
        require!(
            subscription.escrow_balance >= subscription.payment_amount,
            ErrorCode::InsufficientEscrowBalance
        );

        subscription.status = SubscriptionStatus::Active;
        // Reset next execution to now + billing interval
        subscription.next_execution = clock.unix_timestamp + subscription.billing_interval;

        emit!(SubscriptionResumed {
            subscription: ctx.accounts.subscription.key(),
            next_execution: subscription.next_execution,
            timestamp: clock.unix_timestamp,
        });

        Ok(())
    }
}

// ============================================================================
// Account Structures
// ============================================================================

#[account]
#[derive(Default)]
pub struct SubscriptionAccount {
    /// The wallet address of the subscriber
    pub subscriber: Pubkey,
    /// The wallet address of the service provider
    pub service_provider: Pubkey,
    /// Unique identifier for the service
    pub service_id: String,
    /// Amount to pay per billing cycle (in token smallest unit)
    pub payment_amount: u64,
    /// Time between payments in seconds
    pub billing_interval: i64,
    /// Unix timestamp of when the next payment is due
    pub next_execution: i64,
    /// Remaining balance in the escrow
    pub escrow_balance: u64,
    /// Total number of successful payments made
    pub total_payments_made: u32,
    /// Current status of the subscription
    pub status: SubscriptionStatus,
    /// Unix timestamp of when the subscription was created
    pub created_at: i64,
    /// PDA bump seed
    pub bump: u8,
}

impl SubscriptionAccount {
    pub const LEN: usize = 8 + // discriminator
        32 + // subscriber
        32 + // service_provider
        (4 + 32) + // service_id (String with max 32 chars)
        8 + // payment_amount
        8 + // billing_interval
        8 + // next_execution
        8 + // escrow_balance
        4 + // total_payments_made
        1 + // status
        8 + // created_at
        1 + // bump
        64; // padding for future use
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Copy, PartialEq, Eq, Default)]
pub enum SubscriptionStatus {
    #[default]
    Active,
    Cancelled,
    Paused,
    InsufficientFunds,
}

// ============================================================================
// Context Structures
// ============================================================================

#[derive(Accounts)]
#[instruction(service_id: String)]
pub struct InitializeSubscription<'info> {
    #[account(mut)]
    pub subscriber: Signer<'info>,

    /// CHECK: Service provider wallet, validated by the frontend
    pub service_provider: AccountInfo<'info>,

    #[account(
        init,
        payer = subscriber,
        space = SubscriptionAccount::LEN,
        seeds = [b"subscription", subscriber.key().as_ref(), service_id.as_bytes()],
        bump
    )]
    pub subscription: Account<'info, SubscriptionAccount>,

    #[account(
        init,
        payer = subscriber,
        seeds = [b"escrow", subscription.key().as_ref()],
        bump,
        token::mint = mint,
        token::authority = subscription
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub subscriber_token_account: Account<'info, TokenAccount>,

    pub mint: Account<'info, anchor_spl::token::Mint>,

    pub token_program: Program<'info, Token>,
    pub system_program: Program<'info, System>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct ExecuteBillingCycle<'info> {
    #[account(
        mut,
        constraint = subscription.status == SubscriptionStatus::Active @ ErrorCode::SubscriptionNotActive
    )]
    pub subscription: Account<'info, SubscriptionAccount>,

    #[account(
        mut,
        seeds = [b"escrow", subscription.key().as_ref()],
        bump
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(
        mut,
        constraint = service_provider_token_account.owner == subscription.service_provider @ ErrorCode::InvalidServiceProvider
    )]
    pub service_provider_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct CancelSubscription<'info> {
    #[account(mut)]
    pub subscriber: Signer<'info>,

    #[account(
        mut,
        seeds = [b"subscription", subscriber.key().as_ref(), subscription.service_id.as_bytes()],
        bump = subscription.bump,
        constraint = subscription.subscriber == subscriber.key() @ ErrorCode::Unauthorized
    )]
    pub subscription: Account<'info, SubscriptionAccount>,

    #[account(
        mut,
        seeds = [b"escrow", subscription.key().as_ref()],
        bump
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub subscriber_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct FundEscrow<'info> {
    #[account(mut)]
    pub subscriber: Signer<'info>,

    #[account(
        mut,
        seeds = [b"subscription", subscriber.key().as_ref(), subscription.service_id.as_bytes()],
        bump = subscription.bump,
        constraint = subscription.subscriber == subscriber.key() @ ErrorCode::Unauthorized
    )]
    pub subscription: Account<'info, SubscriptionAccount>,

    #[account(
        mut,
        seeds = [b"escrow", subscription.key().as_ref()],
        bump
    )]
    pub escrow_token_account: Account<'info, TokenAccount>,

    #[account(mut)]
    pub subscriber_token_account: Account<'info, TokenAccount>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct PauseSubscription<'info> {
    #[account(mut)]
    pub subscriber: Signer<'info>,

    #[account(
        mut,
        seeds = [b"subscription", subscriber.key().as_ref(), subscription.service_id.as_bytes()],
        bump = subscription.bump,
        constraint = subscription.subscriber == subscriber.key() @ ErrorCode::Unauthorized
    )]
    pub subscription: Account<'info, SubscriptionAccount>,
}

#[derive(Accounts)]
pub struct ResumeSubscription<'info> {
    #[account(mut)]
    pub subscriber: Signer<'info>,

    #[account(
        mut,
        seeds = [b"subscription", subscriber.key().as_ref(), subscription.service_id.as_bytes()],
        bump = subscription.bump,
        constraint = subscription.subscriber == subscriber.key() @ ErrorCode::Unauthorized
    )]
    pub subscription: Account<'info, SubscriptionAccount>,
}

// ============================================================================
// Events
// ============================================================================

#[event]
pub struct SubscriptionCreated {
    pub subscription: Pubkey,
    pub subscriber: Pubkey,
    pub service_id: String,
    pub payment_amount: u64,
    pub billing_interval: i64,
    pub timestamp: i64,
}

#[event]
pub struct PaymentExecuted {
    pub subscription: Pubkey,
    pub amount: u64,
    pub payment_number: u32,
    pub next_payment: i64,
    pub remaining_balance: u64,
    pub timestamp: i64,
}

#[event]
pub struct SubscriptionCancelled {
    pub subscription: Pubkey,
    pub refund_amount: u64,
    pub timestamp: i64,
}

#[event]
pub struct EscrowFunded {
    pub subscription: Pubkey,
    pub amount: u64,
    pub new_balance: u64,
    pub timestamp: i64,
}

#[event]
pub struct SubscriptionPaused {
    pub subscription: Pubkey,
    pub timestamp: i64,
}

#[event]
pub struct SubscriptionResumed {
    pub subscription: Pubkey,
    pub next_execution: i64,
    pub timestamp: i64,
}

// ============================================================================
// Error Codes
// ============================================================================

#[error_code]
pub enum ErrorCode {
    #[msg("Service ID exceeds maximum length of 32 characters")]
    ServiceIdTooLong,
    #[msg("Payment amount must be greater than zero")]
    InvalidPaymentAmount,
    #[msg("Billing interval must be greater than zero")]
    InvalidBillingInterval,
    #[msg("Escrow amount must be at least one billing cycle")]
    InsufficientEscrow,
    #[msg("Subscription is not active")]
    SubscriptionNotActive,
    #[msg("Billing cycle is not yet due")]
    BillingNotDue,
    #[msg("Insufficient escrow balance for payment")]
    InsufficientEscrowBalance,
    #[msg("Subscription has already been cancelled")]
    AlreadyCancelled,
    #[msg("Subscription is cancelled and cannot be modified")]
    SubscriptionCancelled,
    #[msg("Fund amount must be greater than zero")]
    InvalidFundAmount,
    #[msg("Mathematical overflow occurred")]
    MathOverflow,
    #[msg("Unauthorized to perform this action")]
    Unauthorized,
    #[msg("Invalid service provider account")]
    InvalidServiceProvider,
    #[msg("Subscription is not paused")]
    SubscriptionNotPaused,
}
