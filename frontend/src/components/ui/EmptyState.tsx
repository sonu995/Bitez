import React from 'react';
import { Link } from 'react-router-dom';
import { Package, LucideIcon } from 'lucide-react';

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Package,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
  className = ''
}) => {
  return (
    <div className={`text-center py-12 px-4 rounded-2xl bg-white border border-stone-100 shadow-sm ${className}`}>
      <div className="w-16 h-16 mx-auto mb-4 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center border border-orange-100/60 shadow-inner">
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-bold text-stone-900 mb-1.5">{title}</h3>
      {description && (
        <p className="text-sm text-stone-600 max-w-md mx-auto mb-6 leading-relaxed">
          {description}
        </p>
      )}
      {actionLabel && (
        actionTo ? (
          <Link
            to={actionTo}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-[#FF5200] hover:bg-[#E04B00] shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            {actionLabel}
          </Link>
        ) : onAction ? (
          <button
            type="button"
            onClick={onAction}
            className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl font-bold text-sm text-white bg-[#FF5200] hover:bg-[#E04B00] shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
          >
            {actionLabel}
          </button>
        ) : null
      )}
    </div>
  );
};

export default EmptyState;
