import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  border?: boolean;
}

const PADDING_MAP = {
  none: '',
  sm: 'p-3 sm:p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8'
};

export const Card: React.FC<CardProps> = ({
  hover = false,
  padding = 'md',
  border = true,
  children,
  className = '',
  ...props
}) => {
  return (
    <div
      className={`bg-white rounded-2xl shadow-sm ${border ? 'border border-stone-100' : ''} ${PADDING_MAP[padding]} ${hover ? 'transition-all duration-200 hover:shadow-md hover:border-stone-200 hover:-translate-y-0.5' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
