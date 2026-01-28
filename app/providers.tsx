'use client';

import { AppSidebar } from '@/components/shared/app-sidebar';
import { SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { Toaster } from '@/components/ui/sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { usePathname } from 'next/navigation';
import { PropsWithChildren, useState } from 'react';

const routeTitles: Record<string, string> = {
  '/': 'Главная',
  '/shipments': 'Все отгрузки',
  '/search': 'Сканирование',
};

export function Providers({ children }: PropsWithChildren) {
  const [client] = useState(
    new QueryClient({
      defaultOptions: {
        queries: {
          refetchOnWindowFocus: false,
        },
      },
    }),
  );
  const pathname = usePathname();
  const currentTitle = routeTitles[pathname] || '';
  return (
    <QueryClientProvider client={client}>
      <SidebarProvider>
        <AppSidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex justify-between border-b p-4">
            <div className="flex items-center gap-2">
              <SidebarTrigger />
              <h1 className="text-lg font-medium">{currentTitle}</h1>
            </div>
          </div>

          <div className="flex min-w-0 flex-1 p-6">
            <main className="min-w-0 flex-1 overflow-auto">{children}</main>
          </div>
        </div>

        {/* {children} */}
        <Toaster theme="dark" position="bottom-right" duration={1500} />
      </SidebarProvider>
    </QueryClientProvider>
  );
}
