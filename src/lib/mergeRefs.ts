import type React from "react";

/** Unisce più ref in un callback ref; va memoizzato, altrimenti React lo riattacca a ogni render. */
export function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]) {
  return (node: T | null) => {
    const cleanups = refs.map((ref): unknown => {
      if (typeof ref === "function") return ref(node);
      if (ref) (ref as React.MutableRefObject<T | null>).current = node;
    });
    // Si restituisce una pulizia solo se un ref ne ha data una: React 18 non le ammette.
    if (!cleanups.some((cleanup) => typeof cleanup === "function")) return;
    return () => {
      refs.forEach((ref, i) => {
        const cleanup = cleanups[i];
        if (typeof cleanup === "function") cleanup();
        else if (typeof ref === "function") ref(null);
        else if (ref) (ref as React.MutableRefObject<T | null>).current = null;
      });
    };
  };
}
