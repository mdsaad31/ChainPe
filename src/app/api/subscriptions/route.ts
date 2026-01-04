import { NextRequest, NextResponse } from "next/server";

// API route to get subscription details and stats
// In production, this would query the Solana program

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const walletAddress = searchParams.get("wallet");

  if (!walletAddress) {
    return NextResponse.json(
      { error: "Wallet address is required" },
      { status: 400 }
    );
  }

  try {
    // In production, this would:
    // 1. Connect to Solana RPC
    // 2. Query subscriptions for the given wallet
    // 3. Return formatted subscription data

    // Mock response - replace with actual Solana program calls
    const mockSubscriptions = [
      {
        id: "netflix-1",
        serviceId: "netflix",
        serviceName: "Netflix",
        status: "active",
        paymentAmount: 15.49,
        billingInterval: "monthly",
        nextPayment: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        escrowBalance: 46.47,
        totalPaymentsMade: 3,
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: "spotify-1",
        serviceId: "spotify",
        serviceName: "Spotify",
        status: "active",
        paymentAmount: 9.99,
        billingInterval: "monthly",
        nextPayment: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
        escrowBalance: 29.97,
        totalPaymentsMade: 2,
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
      },
    ];

    return NextResponse.json({
      success: true,
      wallet: walletAddress,
      subscriptions: mockSubscriptions,
      stats: {
        total: mockSubscriptions.length,
        active: mockSubscriptions.filter((s) => s.status === "active").length,
        monthlySpending: mockSubscriptions.reduce((acc, s) => acc + s.paymentAmount, 0),
        totalEscrow: mockSubscriptions.reduce((acc, s) => acc + s.escrowBalance, 0),
      },
    });
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, subscriptionId, ...params } = body;

    // Handle various subscription actions
    switch (action) {
      case "create":
        // Validate and create subscription
        return NextResponse.json({
          success: true,
          message: "Subscription creation initiated",
          subscriptionId: `sub_${Date.now()}`,
        });

      case "cancel":
        // Cancel subscription and process refund
        return NextResponse.json({
          success: true,
          message: "Subscription cancelled",
          refundAmount: params.escrowBalance || 0,
        });

      case "pause":
        return NextResponse.json({
          success: true,
          message: "Subscription paused",
        });

      case "resume":
        return NextResponse.json({
          success: true,
          message: "Subscription resumed",
        });

      case "fund":
        return NextResponse.json({
          success: true,
          message: "Escrow funded",
          newBalance: params.amount,
        });

      default:
        return NextResponse.json(
          { error: "Invalid action" },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error("Subscription action error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
