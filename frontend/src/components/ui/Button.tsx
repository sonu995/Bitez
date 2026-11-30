import React from 'react';
import { Loader2, LucideIcon } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: LucideIcon;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
}

const VARIANT_MAP = {
  primary: 'bg-[#FF5200] hover:bg-[#E04B00] text-white shadow-md hover:shadow-lg focus:ring-orange-500',
  secondary: 'bg-stone-900 hover:bg-stone-800 text-white shadow-sm focus:ring-stone-800',
  outline: 'bg-white hover:bg-stone-50 text-stone-700 border border-stone-200 shadow-sm focus:ring-stone-300',
  ghost: 'bg-transparent hover:bg-stone-100 text-stone-700 focus:ring-stone-300',
  danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm focus:ring-rose-500'
};

const SIZE_MAP = {
  sm: 'text-xs px-3 py-1.5 rounded-lg gap-1.5',
  md: 'text-sm px-4 py-2.5 rounded-xl gap-2 font-bold',
  lg: 'text-base px-6 py-3.5 rounded-2xl gap-2.5 font-extrabold'
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  disabled,
  children,
  className = '',
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={`inline-flex items-center justify-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-[0.98] ${VARIANT_MAP[variant]} ${SIZE_MAP[size]} ${fullWidth ? 'w-full' : ''} ${isDisabled ? 'opacity-60 cursor-not-allowed active:scale-100' : 'cursor-pointer'} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin flex-shrink-0" />}
      {!loading && Icon && iconPosition === 'left' && <Icon className="w-4 h-4 flex-shrink-0" />}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon className="w-4 h-4 flex-shrink-0" />}
    </button>
  );
};

export default Button;
