"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { WakeUpNotice } from "@/components/WakeUpNotice";

export function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, refetchOnWindowFocus: false } },
      })
  );

  return (
    <QueryClientProvider client={client}>
      {/* "user": if the system asks for reduced motion, every animation jumps to its end. */}
      <MotionConfig reducedMotion="user">
        {children}
        <WakeUpNotice />
        {/* Toast stack: new toasts push older ones back, hovering fans them out. */}
        <Toaster
          position="bottom-center"
          offset={24}
          toastOptions={{
            classNames: {
              toast:
                "rounded-2xl! border-line! bg-surface! text-ink! shadow-lg! font-sans!",
              description: "text-muted!",
            },
          }}
        />
      </MotionConfig>
    </QueryClientProvider>
  );
}
