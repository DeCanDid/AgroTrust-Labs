import { getCurrentUser } from '@/lib/auth-utils';
import FarmerDashboard from '@/components/dashboards/farmer-dashboard';
import BuyerDashboard from '@/components/dashboards/buyer-dashboard';
import AdminDashboard from '@/components/dashboards/admin-dashboard';

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    return <div>Loading...</div>;
  }

  switch (user.role) {
    case 'farmer':
      return <FarmerDashboard />;
    case 'buyer':
      return <BuyerDashboard />;
    case 'admin':
      return <AdminDashboard />;
    default:
      return <div>Unknown role</div>;
  }
}
