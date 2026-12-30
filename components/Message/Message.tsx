import type { ReactNode } from 'react';

interface MessageProps {
  tone?: 'success' | 'error' | 'info';
  children: ReactNode;
  className?: string;
}

const TONES = {
  success: 'bg-success-wash text-success',
  error: 'bg-danger-wash text-danger',
  info: 'bg-accent-wash text-ink',
};

/** The result of something the person just did, placed next to where they did it. */
const Message = ({ tone = 'error', children, className = '' }: MessageProps) => (
  <div
    role={tone === 'error' ? 'alert' : 'status'}
    className={`rounded-control p-3.5 font-medium break-words ${TONES[tone]} ${className}`}
  >
    {children}
  </div>
);

export default Message;
