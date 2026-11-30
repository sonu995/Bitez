import React from 'react';
import { ORDER_STATUS_MAP, SUBSCRIPTION_STATUS_MAP } from '../../config/constants';

export interface StatusBadgeProps {
  status: string;
  type?: 'order' | 'subscription' | 'general';
  size?: 'sm' | 'md';
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  type = 'order',
  size = 'sm',
  className = ''
}) => {
  const normalized = (status || '').toLowerCase().trim();

  let config: { label: string; bg: string; text: string; border: string; pulse?: boolean } = type === 'subscription'
    ? SUBSCRIPTION_STATUS_MAP[normalized]
    : ORDER_STATUS_MAP[normalized];

  if (!config) {
    config = {
      label: status.replace(/_/g, ' '),
      bg: 'bg-stone-50',
      text: 'text-stone-700',
      border: 'border-stone-200'
    };
  }

  const sizeClasses = size === 'sm'
    ? 'text-[11px] px-2.5 py-0.5'
    : 'text-xs px-3 py-1';

  return (
    <span
      className={`inline-flex items-center font-bold rounded-full border ${config.bg} ${config.text} ${config.border} ${sizeClasses} ${config.pulse ? 'animate-pulse' : ''} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {config.label}
    </span>
  );
};

export default StatusBadge;
