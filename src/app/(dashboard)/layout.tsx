import { redirect } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: BigInt(session.sub) },
    select: { nama: true, username: true, role: true, isActive: true }
  });

  if (!user || !user.isActive) {
    redirect('/api/auth/logout');
  }

  return (
    <AppShell
      user={{
        id: session.sub,
        nama: user.nama,
        username: user.username,
        role: user.role
      }}
    >
      {children}
    </AppShell>
  );
}
