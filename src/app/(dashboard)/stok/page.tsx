import { redirect } from 'next/navigation';
import { StockNotes } from '@/components/stock/StockNotes';
import { getSession } from '@/lib/session';

export const metadata = {
  title: 'Catatan Stok'
};

export default async function StockNotesPage() {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return <StockNotes role={session.role} />;
}
