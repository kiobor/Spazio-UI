import React from "react";
import { cn } from "../../lib/cn";

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        "h-4 w-full animate-pulse rounded-(--spazio-control-radius) bg-border forced-colors:border",
        className,
      )}
      {...props}
      aria-hidden="true"
    />
  );
});

Skeleton.displayName = "Skeleton";

export { Skeleton, type SkeletonProps };
