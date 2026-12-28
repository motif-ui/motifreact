"use client";

import { useCallback, useSyncExternalStore } from "react";

export const mediaQueries = {
  // The primary pointer is a finger (phones, tablets)
  touch: "(pointer: coarse)",
} as const;

const supportsMatchMedia = () => typeof window !== "undefined" && typeof window.matchMedia === "function";

/**
 * Tells whether the given media query matches and follows its changes.
 * On the server, on the first render of hydration and where `matchMedia` is missing, it returns `serverValue`.
 */
const useMediaQuery = (query: string, serverValue = false) => {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!supportsMatchMedia()) return () => {};
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener("change", onChange);
      return () => mediaQueryList.removeEventListener("change", onChange);
    },
    [query],
  );

  const getSnapshot = () => (supportsMatchMedia() ? window.matchMedia(query).matches : serverValue);

  return useSyncExternalStore(subscribe, getSnapshot, () => serverValue);
};

export default useMediaQuery;
