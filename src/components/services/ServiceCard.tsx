'use client';

import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Service } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { ExternalLink } from 'lucide-react';

interface ServiceCardProps {
  service: Service;
  onClick?: () => void;
}

export function ServiceCard({ service, onClick }: ServiceCardProps) {
  const lowestPrice = Math.min(...service.plans.map(p => p.price));
  
  return (
    <Card
      variant="interactive"
      className="cursor-pointer group"
      onClick={onClick}
    >
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 bg-surface-elevated rounded-xl flex items-center justify-center flex-shrink-0">
          <span className="font-heading font-bold text-xl text-primary">
            {service.name.charAt(0)}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-text-primary truncate">
            {service.name}
          </h3>
          <Badge variant="outline" size="sm" className="capitalize">
            {service.category}
          </Badge>
        </div>
      </div>

      <p className="text-small text-text-secondary line-clamp-2 mb-4">
        {service.description}
      </p>

      <div className="flex items-center justify-between pt-4 border-t border-border">
        <div>
          <p className="text-tiny text-text-tertiary">Starting from</p>
          <p className="font-mono font-semibold text-text-primary">
            {formatCurrency(lowestPrice)}
            <span className="text-text-tertiary font-normal">/mo</span>
          </p>
        </div>
        <div className="flex gap-1">
          {service.supportedTokens.slice(0, 3).map((token) => (
            <span
              key={token}
              className="px-2 py-0.5 bg-surface-elevated rounded text-tiny text-text-secondary"
            >
              {token}
            </span>
          ))}
        </div>
      </div>
    </Card>
  );
}
