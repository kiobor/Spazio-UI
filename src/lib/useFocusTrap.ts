import { useEffect, useRef } from "react";

const CANDIDATE_SELECTOR =
  'a[href], area[href], button, input:not([type="hidden"]), select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable]:not([contenteditable="false"]), [tabindex]';

// Solo il dialogo in cima alla pila gestisce Tab, altrimenti quello sotto si riprende il focus.
const trapStack: HTMLElement[] = [];

function isRendered(element: HTMLElement, container: HTMLElement) {
  if (getComputedStyle(element).visibility === "hidden") return false;
  for (let node = element; node !== container && node.parentElement; node = node.parentElement) {
    if (node.hidden || node.hasAttribute("inert") || getComputedStyle(node).display === "none") {
      return false;
    }
    const parent = node.parentElement;
    if (parent instanceof HTMLDetailsElement && !parent.open) {
      if (node !== parent.querySelector(":scope > summary")) return false;
    }
  }
  return true;
}

function sameRadioGroup(a: Element, b: Element) {
  return (
    a instanceof HTMLInputElement &&
    b instanceof HTMLInputElement &&
    a.type === "radio" &&
    b.type === "radio" &&
    a.name !== "" &&
    a.name === b.name &&
    a.form === b.form
  );
}

function getTabbable(container: HTMLElement) {
  const elements = Array.from(container.querySelectorAll<HTMLElement>(CANDIDATE_SELECTOR)).filter(
    (el) =>
      !el.matches(":disabled") &&
      !(Number(el.getAttribute("tabindex")) < 0) &&
      (el.tagName !== "SUMMARY" ||
        el.hasAttribute("tabindex") ||
        el === el.parentElement?.querySelector(":scope > summary")) &&
      isRendered(el, container),
  );
  // In un gruppo di radio con una selezione, Tab raggiunge solo quella.
  return elements.filter(
    (el) =>
      !elements.some(
        (other) => other !== el && (other as HTMLInputElement).checked && sameRadioGroup(el, other),
      ),
  );
}

export function useFocusTrap(isActive: boolean) {
  const containerRef = useRef<HTMLDivElement>(null);
  const focusBeforeCommitRef = useRef<HTMLElement | null>(null);
  const autoFocusedRef = useRef<HTMLElement | null>(null);

  // Letto durante il render: autoFocus sposta il focus nel commit, prima di qualsiasi effetto.
  if (!isActive) focusBeforeCommitRef.current = null;
  else if (typeof document !== "undefined") {
    focusBeforeCommitRef.current ??= document.activeElement as HTMLElement | null;
  }

  useEffect(() => {
    if (!isActive) return;

    const container = containerRef.current;
    if (!container) return;

    let previousFocus = document.activeElement as HTMLElement | null;
    if (container.contains(previousFocus)) {
      autoFocusedRef.current = previousFocus;
      previousFocus = focusBeforeCommitRef.current;
    } else {
      // In StrictMode l'effetto riparte dopo la pulizia: l'elemento con autoFocus va ripreso.
      const autoFocused = autoFocusedRef.current;
      const initial =
        autoFocused && container.contains(autoFocused) ? autoFocused : getTabbable(container)[0];
      (initial ?? container).focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || trapStack[trapStack.length - 1] !== container) return;
      const tabbable = getTabbable(container);
      if (tabbable.length === 0) {
        e.preventDefault();
        container.focus();
        return;
      }

      // Si va a capo se in quella direzione non resta nulla nel dialogo, o se il focus ne è uscito
      // (elemento rimosso o disabilitato).
      const active = document.activeElement;
      const direction = e.shiftKey
        ? Node.DOCUMENT_POSITION_PRECEDING
        : Node.DOCUMENT_POSITION_FOLLOWING;
      const hasNext =
        active !== null &&
        container.contains(active) &&
        tabbable.some(
          (el) => active.compareDocumentPosition(el) & direction && !sameRadioGroup(active, el),
        );
      if (!hasNext) {
        e.preventDefault();
        tabbable[e.shiftKey ? tabbable.length - 1 : 0].focus();
      }
    };

    trapStack.push(container);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      trapStack.splice(trapStack.indexOf(container), 1);
      document.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [isActive]);

  return containerRef;
}
