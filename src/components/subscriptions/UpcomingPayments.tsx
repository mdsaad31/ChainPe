'use client';

import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Subscription } from '@/types';
import { formatToken, formatDate } from '@/lib/utils';
import { Calendar, ArrowRight } from 'lucide-react';

interface UpcomingPaymentsProps {
  subscriptions: Subscription[];
}

export function UpcomingPayments({ subscriptions }: UpcomingPaymentsProps) {
  // Sort by next payment date
  const sortedSubscriptions = [...subscriptions]
    .filter(s => s.status === 'active')
    .sort((a, b) => new Date(a.nextPaymentDate).getTime() - new Date(b.nextPaymentDate).getTime())
    .slice(0, 5);

  if (sortedSubscriptions.length === 0) {
    return (
      <Card variant="elevated">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            Upcoming Payments
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4">
          <p className="text-text-secondary text-small text-center py-4">
            No upcoming payments
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card variant="elevated">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          Upcoming Payments
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-border" />
          
          <div className="space-y-4">
            {sortedSubscriptions.map((subscription, index) => {
              const service = subscription.service;
              const daysUntil = Math.ceil(
                (new Date(subscription.nextPaymentDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
              );
              
              return (
                <div key={subscription.id} className="relative flex items-start gap-4 pl-8">
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-1.5 w-3 h-3 rounded-full border-2 ${
                      index === 0
                        ? 'border-primary bg-primary'
                        : 'border-border bg-background'
                    }`}
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-text-primary text-small truncate">
                          {service?.name || 'Unknown'}
                        </p>
                        <p className="text-tiny text-text-tertiary">
                          {formatDate(subscription.nextPaymentDate)}
                        </p>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-mono text-small text-text-primary">
                          {formatToken(subscription.paymentAmount, subscription.token)}
                        </p>
                        <Badge
                          variant={daysUntil <= 3 ? 'warning' : 'default'}
                          size="sm"
                        >
                          {daysUntil === 0
                            ? 'Today'
                            : daysUntil === 1
                            ? 'Tomorrow'
                            : `${daysUntil} days`}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
