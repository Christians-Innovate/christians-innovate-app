'use client';

import { useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  title: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  /** Stays in view below the scrolling content, e.g. the main button. */
  footer?: ReactNode;
  size?: 'md' | 'lg';
}

const SIZES = { md: 'sm:max-w-lg', lg: 'sm:max-w-3xl' };

/**
 * Rises from the bottom edge on a phone and sits in the middle of a wider screen. Render it only
 * while it is open. Escape and the phone's Back button close it, and focus returns to where it was.
 */
const Dialog = ({ title, description, onClose, children, footer, size = 'md' }: DialogProps) => {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  // A layout effect, so that closing happens while the dialog is still on the page and focus can return.
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  const closeFromBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    // A stray tap must not throw away a half-written form.
    if (event.target === event.currentTarget && !event.currentTarget.querySelector('form')) onClose();
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        // File pickers inside the dialog also send a cancel event.
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        onClose();
      }}
      onClose={(event) => {
        if (event.target === event.currentTarget && !event.currentTarget.open) onClose();
      }}
      onClick={closeFromBackdrop}
      className={`mx-0 mt-auto mb-0 max-h-[92dvh] w-full max-w-none flex-col overflow-hidden rounded-t-panel bg-surface text-left text-base font-normal text-ink shadow-xl backdrop:bg-ink/60 open:flex sm:m-auto sm:max-h-[85dvh] sm:rounded-panel motion-safe:transition-[translate,opacity] motion-safe:duration-200 starting:open:translate-y-6 starting:open:opacity-0 ${SIZES[size]}`}
    >
      <div className="flex shrink-0 items-start gap-3 border-b border-rule py-3 pr-3 pl-5 sm:pl-6">
        <div className="min-w-0 flex-1 py-2">
          <h2 id={titleId} className="text-xl leading-snug font-bold break-words">
            {title}
          </h2>
          {description && <p className="mt-1 text-ink-muted">{description}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-accent-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
        >
          <X aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>
      {/* Focusable, so that the arrow keys can scroll it in every browser */}
      <div
        tabIndex={0}
        className={`min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent sm:p-6 ${
          footer ? '' : 'pb-[max(1.25rem,env(safe-area-inset-bottom))]'
        }`}
      >
        {children}
      </div>
      {footer && (
        <div className="flex shrink-0 flex-col gap-2 border-t border-rule p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  );
};

export default Dialog;
