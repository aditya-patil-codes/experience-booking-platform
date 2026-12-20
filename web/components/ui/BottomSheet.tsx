"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  trigger: React.ReactNode; // the button that opens it. Radix returns focus to it on close
  children: React.ReactNode;
  footer: React.ReactNode;
};

// Bottom sheet for phones. Radix keeps keyboard focus inside, closes on Escape and gives focus
// back to the button that opened it. Motion does the spring and the drag.
export function BottomSheet({ open, onOpenChange, title, trigger, children, footer }: Props) {
  const drag = useDragControls();

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-ink/45"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className="fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] max-w-xl flex-col rounded-t-3xl bg-paper outline-none"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", bounce: 0.12, duration: 0.45 }}
                drag="y"
                // Only the top bar starts a drag, so the content can still scroll.
                dragListener={false}
                dragControls={drag}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0, bottom: 1 }}
                onDragEnd={(_, info) => {
                  if (info.offset.y > 110 || info.velocity.y > 500) onOpenChange(false);
                }}
              >
                <div
                  onPointerDown={(e) => drag.start(e)}
                  className="flex touch-none items-center justify-between px-5 pt-5 pb-2"
                >
                  <span aria-hidden className="absolute inset-x-0 top-2 mx-auto h-1 w-10 rounded-full bg-line" />
                  <Dialog.Title className="text-2xl font-bold">{title}</Dialog.Title>
                  <Dialog.Close
                    aria-label="Close"
                    onPointerDown={(e) => e.stopPropagation()}
                    className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-sand"
                  >
                    <X className="size-5" aria-hidden />
                  </Dialog.Close>
                </div>
                <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
                <div className="border-t border-line px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
