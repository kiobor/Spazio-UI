import React, { useState } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button";

interface StreamingTextProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  text: string;
  streaming: boolean;
  onStop?: () => void;
  stopLabel?: string;
  streamingLabel?: string;
  completeLabel?: string;
}

const StreamingText = React.forwardRef<HTMLDivElement, StreamingTextProps>(
  (
    {
      className,
      text,
      streaming,
      onStop,
      stopLabel = "Stop generating",
      streamingLabel = "Generating response…",
      completeLabel = "Response complete",
      ...props
    },
    ref,
  ) => {
    const [previous, setPrevious] = useState(streaming);
    const [completed, setCompleted] = useState(false);
    const [stopFocused, setStopFocused] = useState(false);

    // Solo il passaggio da streaming a fermo va annunciato, non un testo montato già completo.
    if (previous !== streaming) {
      setPrevious(streaming);
      setCompleted(!streaming);
    }

    return (
      <div ref={ref} className={cn("w-full min-w-0 text-sm text-foreground", className)} {...props}>
        <div aria-busy={streaming} className="whitespace-pre-wrap break-words">
          {text}
        </div>
        {streaming && <p className="mt-2 text-muted-foreground">{streamingLabel}</p>}
        {/* Il bottone resta finché ha il focus: rimuoverlo lo farebbe cadere sul body. */}
        {onStop && (streaming || stopFocused) && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            className="mt-2 focus-visible:outline-hidden aria-disabled:cursor-not-allowed aria-disabled:opacity-50 forced-colors:aria-disabled:text-[GrayText]"
            aria-disabled={!streaming || undefined}
            onClick={streaming ? onStop : undefined}
            onFocus={() => setStopFocused(true)}
            onBlur={() => setStopFocused(false)}
          >
            {stopLabel}
          </Button>
        )}
        <div role="status" className="sr-only">
          {completed ? completeLabel : null}
        </div>
      </div>
    );
  },
);
StreamingText.displayName = "StreamingText";

export { StreamingText, type StreamingTextProps };
