import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { Modal, type ModalProps } from "../Modal";

// starting: anima l'ingresso senza bisogno di un keyframe per ogni lato.
const drawerVariants = cva(
  "animate-none transition-[translate] duration-(--spazio-duration-base) ease-spazio",
  {
    variants: {
      side: {
        left: "h-full max-h-full max-w-[min(24rem,calc(100vw-3rem))] rounded-l-none border-y-0 border-l-0 starting:-translate-x-full",
        right:
          "h-full max-h-full max-w-[min(24rem,calc(100vw-3rem))] rounded-r-none border-y-0 border-r-0 starting:translate-x-full",
        bottom:
          "max-h-[85dvh] max-w-full rounded-b-none border-x-0 border-b-0 starting:translate-y-full",
      },
    },
    defaultVariants: {
      side: "right",
    },
  },
);

const overlayClasses = {
  left: "items-stretch justify-start p-0",
  right: "items-stretch justify-end p-0",
  bottom: "items-end justify-center p-0",
};

interface DrawerProps
  extends Omit<ModalProps, "size" | "overlayClassName">, VariantProps<typeof drawerVariants> {}

/** Pannello laterale modale: è un Modal con un'altra posizione. */
const Drawer = React.forwardRef<HTMLDivElement, DrawerProps>(
  ({ side, className, ...props }, ref) => (
    <Modal
      {...props}
      ref={ref}
      overlayClassName={overlayClasses[side ?? "right"]}
      className={cn(drawerVariants({ side }), className)}
    />
  ),
);

Drawer.displayName = "Drawer";

export { Drawer, drawerVariants, type DrawerProps };
