'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { MobileTabBar } from './MobileTabBar';
import { navigation } from '@/data/navigation';
import type { SessionUser } from '@/types';

export function AppShell({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const items = navigation[user.role];
  const current = items.find((item) => pathname.startsWith(item.to));

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast('Anda telah keluar. Sampai jumpa!');
      router.replace('/login');
      router.refresh();
    } catch {
      toast.error('Gagal keluar. Coba lagi.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-cream text-ink print:bg-white">
      <Sidebar items={items} />
      <div className="md:pl-[112px] xl:pl-[272px] print:pl-0">
        <TopBar title={current?.label ?? ''} user={user} onLogout={handleLogout} />
        <main className="px-4 pb-28 md:px-6 md:pb-8 print:px-0 print:pb-0">{children}</main>
      </div>
      <MobileTabBar items={items} />
    </div>
  );
}
