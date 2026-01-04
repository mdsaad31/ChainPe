"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useWallet } from "@solana/wallet-adapter-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import {
  Settings,
  Bell,
  Shield,
  CreditCard,
  Globe,
  Moon,
  Sun,
  Smartphone,
  Mail,
  AlertTriangle,
  CheckCircle,
  Copy,
  ExternalLink,
} from "lucide-react";
import { useDemoStore, DEMO_WALLET_ADDRESS } from "@/stores/demoStore";

export default function SettingsPage() {
  const { publicKey, connected } = useWallet();
  const router = useRouter();
  const { isDemoMode } = useDemoStore();
  const [activeTab, setActiveTab] = useState("general");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!connected && !isDemoMode) {
      router.push('/');
    }
  }, [connected, isDemoMode, router]);

  if (!connected && !isDemoMode) {
    return null;
  }

  // Get wallet address (demo or real)
  const walletAddress = isDemoMode ? DEMO_WALLET_ADDRESS : publicKey?.toBase58() || '';

  // Settings state
  const [settings, setSettings] = useState({
    theme: "dark",
    currency: "USD",
    language: "en",
    emailNotifications: true,
    pushNotifications: true,
    paymentReminders: true,
    lowBalanceAlerts: true,
    marketingEmails: false,
    twoFactorEnabled: false,
    autoRenew: true,
    defaultToken: "USDC",
    defaultEscrowMonths: 3,
  });

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const tabs = [
    { id: "general", label: "General", icon: Settings },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "security", label: "Security", icon: Shield },
    { id: "payment", label: "Payment", icon: CreditCard },
  ];

  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Appearance</h3>
        <div className="grid gap-4">
          <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              {settings.theme === "dark" ? (
                <Moon className="w-5 h-5 text-primary" />
              ) : (
                <Sun className="w-5 h-5 text-yellow-500" />
              )}
              <div>
                <p className="text-text-primary font-medium">Theme</p>
                <p className="text-text-muted text-sm">Choose your preferred theme</p>
              </div>
            </div>
            <Select
              value={settings.theme}
              onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
              className="w-32"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <Globe className="w-5 h-5 text-primary" />
              <div>
                <p className="text-text-primary font-medium">Language</p>
                <p className="text-text-muted text-sm">Select your language</p>
              </div>
            </div>
            <Select
              value={settings.language}
              onChange={(e) => setSettings({ ...settings, language: e.target.value })}
              className="w-32"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="ja">日本語</option>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <CreditCard className="w-5 h-5 text-primary" />
              <div>
                <p className="text-text-primary font-medium">Currency Display</p>
                <p className="text-text-muted text-sm">Choose your preferred currency</p>
              </div>
            </div>
            <Select
              value={settings.currency}
              onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              className="w-32"
            >
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
              <option value="JPY">JPY (¥)</option>
            </Select>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Wallet</h3>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-muted text-sm mb-1">Connected Wallet</p>
                {walletAddress ? (
                  <div className="flex items-center gap-2">
                    <code className="text-text-primary font-mono text-sm">
                      {walletAddress.slice(0, 8)}...{walletAddress.slice(-8)}
                    </code>
                    <button
                      onClick={copyAddress}
                      className="p-1.5 hover:bg-surface-light rounded-lg transition-colors"
                    >
                      {copied ? (
                        <CheckCircle className="w-4 h-4 text-success" />
                      ) : (
                        <Copy className="w-4 h-4 text-text-muted" />
                      )}
                    </button>
                    <a
                      href={`https://explorer.solana.com/address/${walletAddress}?cluster=devnet`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 hover:bg-surface-light rounded-lg transition-colors"
                    >
                      <ExternalLink className="w-4 h-4 text-text-muted" />
                    </a>
                    {isDemoMode && (
                      <Badge variant="default" className="ml-2">Demo</Badge>
                    )}
                  </div>
                ) : (
                  <p className="text-text-muted">No wallet connected</p>
                )}
              </div>
              <Badge variant="outline">Devnet</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderNotificationSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Email Notifications</h3>
        <div className="space-y-3">
          {[
            {
              key: "emailNotifications",
              icon: Mail,
              title: "Email Notifications",
              desc: "Receive important updates via email",
            },
            {
              key: "paymentReminders",
              icon: Bell,
              title: "Payment Reminders",
              desc: "Get notified before subscription payments",
            },
            {
              key: "lowBalanceAlerts",
              icon: AlertTriangle,
              title: "Low Balance Alerts",
              desc: "Alert when escrow balance is running low",
            },
            {
              key: "marketingEmails",
              icon: Mail,
              title: "Marketing Emails",
              desc: "Receive news and promotional offers",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50"
            >
              <div className="flex items-center gap-3">
                <item.icon className="w-5 h-5 text-primary" />
                <div>
                  <p className="text-text-primary font-medium">{item.title}</p>
                  <p className="text-text-muted text-sm">{item.desc}</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings[item.key as keyof typeof settings] as boolean}
                  onChange={(e) => setSettings({ ...settings, [item.key]: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
              </label>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Push Notifications</h3>
        <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
          <div className="flex items-center gap-3">
            <Smartphone className="w-5 h-5 text-primary" />
            <div>
              <p className="text-text-primary font-medium">Push Notifications</p>
              <p className="text-text-muted text-sm">Receive real-time notifications on your device</p>
            </div>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={settings.pushNotifications}
              onChange={(e) => setSettings({ ...settings, pushNotifications: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
          </label>
        </div>
      </div>
    </div>
  );

  const renderSecuritySettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Account Security</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-primary" />
              <div>
                <p className="text-text-primary font-medium">Two-Factor Authentication</p>
                <p className="text-text-muted text-sm">Add an extra layer of security</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              {settings.twoFactorEnabled ? "Disable" : "Enable"}
            </Button>
          </div>

          <Card className="bg-surface-light/50 border-warning/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-warning/10 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-warning" />
                </div>
                <div>
                  <p className="text-text-primary font-medium mb-1">Wallet Security Notice</p>
                  <p className="text-text-muted text-sm">
                    Your wallet's private keys are never shared with ChainPe. Always ensure you're
                    signing transactions from trusted sources.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Session Management</h3>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-text-primary font-medium">Active Sessions</p>
                <p className="text-text-muted text-sm">Manage your active browser sessions</p>
              </div>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Danger Zone</h3>
        <Card className="border-error/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-error font-medium">Delete Account</p>
                <p className="text-text-muted text-sm">
                  Permanently delete your account and all data
                </p>
              </div>
              <Button variant="outline" size="sm" className="border-error text-error hover:bg-error/10">
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderPaymentSettings = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Default Settings</h3>
        <div className="grid gap-4">
          <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <CreditCard className="w-5 h-5 text-primary" />
              <div>
                <p className="text-text-primary font-medium">Default Token</p>
                <p className="text-text-muted text-sm">Preferred token for payments</p>
              </div>
            </div>
            <Select
              value={settings.defaultToken}
              onChange={(e) => setSettings({ ...settings, defaultToken: e.target.value })}
              className="w-32"
            >
              <option value="USDC">USDC</option>
              <option value="SOL">SOL</option>
              <option value="USDT">USDT</option>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-primary" />
              <div>
                <p className="text-text-primary font-medium">Default Escrow Duration</p>
                <p className="text-text-muted text-sm">How many months to fund upfront</p>
              </div>
            </div>
            <Select
              value={settings.defaultEscrowMonths.toString()}
              onChange={(e) =>
                setSettings({ ...settings, defaultEscrowMonths: parseInt(e.target.value) })
              }
              className="w-32"
            >
              <option value="1">1 Month</option>
              <option value="3">3 Months</option>
              <option value="6">6 Months</option>
              <option value="12">12 Months</option>
            </Select>
          </div>

          <div className="flex items-center justify-between p-4 bg-surface-light/50 rounded-xl border border-border/50">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-primary" />
              <div>
                <p className="text-text-primary font-medium">Auto-Renew Subscriptions</p>
                <p className="text-text-muted text-sm">Automatically top up escrow when low</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoRenew}
                onChange={(e) => setSettings({ ...settings, autoRenew: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-surface-light rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
            </label>
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold text-text-primary mb-4">Token Balances</h3>
        <div className="grid gap-3">
          {[
            { token: "SOL", balance: "2.5", usd: "$367.50" },
            { token: "USDC", balance: "150.00", usd: "$150.00" },
            { token: "USDT", balance: "75.00", usd: "$75.00" },
          ].map((item) => (
            <Card key={item.token}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-primary font-bold text-sm">{item.token[0]}</span>
                    </div>
                    <div>
                      <p className="text-text-primary font-medium">{item.token}</p>
                      <p className="text-text-muted text-sm">{item.balance}</p>
                    </div>
                  </div>
                  <p className="text-text-primary font-medium">{item.usd}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 py-8 pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-text-primary mb-2">Settings</h1>
          <p className="text-text-muted mb-8">Manage your account preferences and settings</p>

          <div className="grid md:grid-cols-[240px_1fr] gap-8">
            {/* Sidebar */}
            <div className="space-y-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                    activeTab === tab.id
                      ? "bg-primary/10 text-primary"
                      : "text-text-muted hover:text-text-primary hover:bg-surface-light"
                  }`}
                >
                  <tab.icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Content */}
            <Card>
              <CardContent className="p-6">
                {activeTab === "general" && renderGeneralSettings()}
                {activeTab === "notifications" && renderNotificationSettings()}
                {activeTab === "security" && renderSecuritySettings()}
                {activeTab === "payment" && renderPaymentSettings()}
              </CardContent>
            </Card>
          </div>

          {/* Save Button */}
          <div className="flex justify-end mt-6 gap-3">
            <Button variant="ghost">Cancel</Button>
            <Button>Save Changes</Button>
          </div>
        </motion.div>
      </div>

      <Footer />
    </main>
  );
}
