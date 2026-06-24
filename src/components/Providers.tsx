"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { SeekerAuthProvider } from "@/components/SeekerAuthProvider";
import { MessagingProvider } from "@/components/messaging/MessagingProvider";
import { MessagingDock } from "@/components/messaging/MessagingDock";
import { useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <SeekerAuthProvider>
        <MessagingProvider>
          <TooltipProvider>
            {children}
            <MessagingDock />
            <Toaster />
            <Sonner />
          </TooltipProvider>
        </MessagingProvider>
      </SeekerAuthProvider>
    </QueryClientProvider>
  );
}
