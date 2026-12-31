import { useEffect, useRef, type RefObject } from 'react';

/** Closes an open menu when you press Escape or press anywhere outside `containerRef`. */
export function useDismiss(
  open: boolean,
  containerRef: RefObject<HTMLElement | null>,
  close: (reason: 'escape' | 'outside') => void,
) {
  const closeRef = useRef(close);
  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) closeRef.current('outside');
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current('escape');
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, containerRef]);
}
