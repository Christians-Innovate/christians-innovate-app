import React from 'react';

interface CardProps {
  children: React.ReactNode;
  title?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

/**
 * A reusable Card component deduced from Next.js structural patterns.
 * Uses composition and conditional slot rendering.
 */
const Card = ({ children, title, footer, className }: CardProps) => {
  return (
    <div className={`bg-surface rounded-panel flex flex-col overflow-hidden ${className || ''}`}>
      {title && (
        <header className="px-6 pt-6 sm:px-8 sm:pt-8 font-bold text-2xl tracking-tight">
          {title}
        </header>
      )}
      
      <div className="p-6 sm:p-8 flex-1">
        {children}
      </div>

      {footer && (
        <footer className="px-6 py-4 sm:px-8 border-t border-rule">
          {footer}
        </footer>
      )}
    </div>
  );
};

export default Card;
