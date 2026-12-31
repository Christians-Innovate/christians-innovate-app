'use client';

import { useEffect, useState } from 'react';
import Cookies from 'js-cookie';
import { Info, X, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { NOTICE_REGISTRY, NoticeType } from '@/types/notices';

/**
 * @component NoticeHandler
 * @description Detects and displays "flash" notices set by the middleware via cookies.
 * Features a right-aligned layout, animated progress bar, and inclusive hover-pause logic.
 * Content is driven by a secure registry to prevent injection attacks.
 * Pillar: Security - Prevents notice forgery by relying on server-set cookies.
 * Pillar: Performance - Uses CSS animation play-state for smooth, efficient pausing/resuming.
 */

const TYPE_MAP: Record<NoticeType, {
  container: string;
  icon: any;
  iconColor: string;
  bar: string;
  title: string;
  message: string;
  role: 'status' | 'alert';
}> = {
  success: {
    container: 'bg-success-wash border-success/40',
    icon: CheckCircle2,
    iconColor: 'text-success',
    bar: 'bg-success',
    title: 'text-success',
    message: 'text-success',
    role: 'status',
  },
  info: {
    container: 'bg-accent-wash border-rule',
    icon: Info,
    iconColor: 'text-accent',
    bar: 'bg-accent',
    title: 'text-accent-hover',
    message: 'text-accent',
    role: 'status',
  },
  warning: {
    container: 'bg-caution-wash border-danger/40',
    icon: AlertTriangle,
    iconColor: 'text-danger',
    bar: 'bg-danger',
    title: 'text-danger',
    message: 'text-danger',
    role: 'alert',
  },
  error: {
    container: 'bg-danger-wash border-danger/40',
    icon: XCircle,
    iconColor: 'text-danger',
    bar: 'bg-danger',
    title: 'text-danger',
    message: 'text-danger',
    role: 'alert',
  },
};

export function NoticeHandler() {
  const [slug, setSlug] = useState<string | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    // 1. Check for the flash cookie
    const val = Cookies.get('next_notice');
    if (val) {
      // Pillar: Security - Only set slug if it exists in our registry
      if (NOTICE_REGISTRY[val]) {
        setSlug(val);
      }
      // 2. Immediate Purge (Flash Logic): Ensure notice only shows once
      Cookies.remove('next_notice', { path: '/' });
    }
  }, []);

  const config = slug ? NOTICE_REGISTRY[slug] : null;
  if (!config) return null;

  const styles = TYPE_MAP[config.type];
  const Icon = styles.icon;

  return (
    <>
      <style>{`
        @keyframes shrink {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
        .animate-shrink {
          animation: shrink 10s linear forwards;
          transform-origin: left;
        }
      `}</style>
      <div 
        role={styles.role} 
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="fixed inset-x-3 top-16 z-50 sm:left-auto sm:w-96"
      >
        <div className={`${styles.container} overflow-hidden rounded-control border shadow-lg`}>
          <div className="flex items-start gap-3 py-2 pr-2 pl-4">
            <Icon className={`h-5 w-5 ${styles.iconColor} mt-2.5 shrink-0`} aria-hidden="true" />
            <div className="min-w-0 flex-1 py-2">
              <p className={`font-semibold ${styles.title}`}>{config.title}</p>
              <p className={`mt-1 ${styles.message}`}>
                {config.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSlug(null)}
              className={`${styles.iconColor} flex h-11 w-11 shrink-0 items-center justify-center rounded-control hover:opacity-70 focus-visible:outline-2`}
              aria-label="Close notification"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          
          {/* Pillar: Accessibility - Decorative progress bar hidden from screen readers */}
          <div 
            aria-hidden="true"
            onAnimationEnd={() => setSlug(null)}
            className={`h-1 ${styles.bar} animate-shrink`}
            style={{ animationPlayState: isHovered ? 'paused' : 'running' }}
          />
        </div>
      </div>
    </>
  );
}