import { useRef, useEffect, useState, useCallback } from 'react';

interface UseVisibilityObserverOptions {
  threshold?: number;
  rootMargin?: string;
}

/**
 * Hook that tracks whether an element is visible in the viewport
 * Uses Intersection Observer pattern for efficient visibility tracking
 */
export function useVisibilityObserver<T extends HTMLElement>(
  options: UseVisibilityObserverOptions = {}
): {
  ref: React.RefObject<T | null>;
  isVisible: boolean;
} {
  const { threshold = 0.1, rootMargin = '0px' } = options;
  const elementRef = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsVisible(entry.isIntersecting);
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [threshold, rootMargin]);

  return {
    ref: elementRef,
    isVisible,
  };
}

/**
 * Hook that only polls for data when the component is visible
 * Combines visibility detection with a polling callback
 */
export function useVisiblePolling(
  pollCallback: () => void | Promise<void>,
  pollInterval: number,
  enabled = true
): {
  ref: React.RefObject<HTMLDivElement | null>;
  isVisible: boolean;
  isPolling: boolean;
} {
  const { ref, isVisible } = useVisibilityObserver<HTMLDivElement>();
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  const startPolling = useCallback(() => {
    if (intervalRef.current !== null) return;
    
    setIsPolling(true);
    pollCallback();
    
    intervalRef.current = window.setInterval(() => {
      if (mountedRef.current) {
        pollCallback();
      }
    }, pollInterval);
  }, [pollCallback, pollInterval]);

  const stopPolling = useCallback(() => {
    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;

    if (enabled && isVisible) {
      startPolling();
    } else {
      stopPolling();
    }

    return () => {
      mountedRef.current = false;
      stopPolling();
    };
  }, [enabled, isVisible, startPolling, stopPolling]);

  return {
    ref,
    isVisible,
    isPolling,
  };
}

export default useVisibilityObserver;
