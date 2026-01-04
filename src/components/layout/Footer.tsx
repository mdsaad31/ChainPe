'use client';

import Link from 'next/link';
import { Github, Twitter, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-surface border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center">
                <span className="font-heading font-bold text-background text-lg">C</span>
              </div>
              <span className="font-heading font-bold text-xl text-text-primary">
                ChainPe
              </span>
            </div>
            <p className="text-text-secondary text-small max-w-md">
              Crypto-native subscriptions for a Web2 world. Pay for your favorite services 
              using SOL, USDC, or any SPL token. Powered by Solana smart contracts.
            </p>
            <div className="flex gap-4 mt-4">
              <a
                href="https://github.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-tertiary hover:text-text-primary transition-colors"
              >
                <Github className="h-5 w-5" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-tertiary hover:text-text-primary transition-colors"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="https://discord.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-tertiary hover:text-text-primary transition-colors"
              >
                <MessageCircle className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-heading font-semibold text-text-primary mb-4">Product</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/services" className="text-text-secondary hover:text-primary transition-colors text-small">
                  Services
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-text-secondary hover:text-primary transition-colors text-small">
                  Dashboard
                </Link>
              </li>
              <li>
                <a href="#" className="text-text-secondary hover:text-primary transition-colors text-small">
                  Documentation
                </a>
              </li>
              <li>
                <a href="#" className="text-text-secondary hover:text-primary transition-colors text-small">
                  API Reference
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-text-primary mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-text-secondary hover:text-primary transition-colors text-small">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-text-secondary hover:text-primary transition-colors text-small">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-text-secondary hover:text-primary transition-colors text-small">
                  Cookie Policy
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-text-tertiary text-small">
            © 2026 ChainPe. All rights reserved.
          </p>
          <p className="text-text-tertiary text-small flex items-center gap-2">
            Built on
            <span className="text-primary font-medium">Solana</span>
            <span className="inline-block w-2 h-2 rounded-full bg-success" />
          </p>
        </div>
      </div>
    </footer>
  );
}
