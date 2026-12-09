import { redirect } from 'next/navigation';
import { getSession } from '@/lib/session';
import { LoginForm } from './LoginForm';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Masuk'
};

export default async function LoginPage() {
  const session = await getSession();

  if (session) {
    redirect(session.role === 'owner' ? '/master-menu' : '/kasir');
  }

  return <LoginForm />;
}
