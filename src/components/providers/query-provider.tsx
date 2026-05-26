"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { SessionProvider } from "next-auth/react";

export function QueryProvider({ 
  children,
  session 
}: { 
  children: ReactNode;
  session?: any;
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute (data is fresh for 1 min)
            gcTime: 5 * 60 * 1000, // 5 minutes (garbage collection time)
            refetchOnWindowFocus: false, // Prevents aggressive refetching when switching tabs
            retry: 1, // Only retry failed requests once to avoid UI hanging
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      <SessionProvider session={session}>{children}</SessionProvider>
    </QueryClientProvider>
  );
}
