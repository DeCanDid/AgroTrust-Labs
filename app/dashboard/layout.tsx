import { requireAuth } from '@/lib/auth-utils';
import Sidebar from '@/components/dashboard/sidebar';
import Header from '@/components/dashboard/header';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAuth();

  return (
    <div className="flex h-screen bg-background max-md:flex-col">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-auto">
          <div className="p-4 md:p-6 max-w-7xl mx-auto max-md:pt-16">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
