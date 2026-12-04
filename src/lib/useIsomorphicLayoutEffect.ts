import { useEffect, useLayoutEffect } from "react";

// React 18 avvisa per ogni useLayoutEffect eseguito durante il rendering sul server.
export const useIsomorphicLayoutEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;
