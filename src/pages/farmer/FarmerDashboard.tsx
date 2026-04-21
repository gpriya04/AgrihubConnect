import { useLocation } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import FarmerOverview from './modules/FarmerOverview';
import FarmerProducts from './modules/FarmerProducts';
import FarmerOrders from './modules/FarmerOrders';
import FarmerAnalytics from './modules/FarmerAnalytics';
import FarmerClusterPricing from './modules/FarmerClusterPricing';
import FarmerProfile from './modules/FarmerProfile';

export default function FarmerDashboard() {
  const { pathname } = useLocation();

  const renderModule = () => {
    switch (pathname) {
      case '/farmer/products': return <FarmerProducts />;
      case '/farmer/orders': return <FarmerOrders />;
      case '/farmer/analytics': return <FarmerAnalytics />;
      case '/farmer/cluster-pricing': return <FarmerClusterPricing />;
      case '/farmer/profile': return <FarmerProfile />;
      default: return <FarmerOverview />;
    }
  };

  return (
    <DashboardLayout>
      {renderModule()}
    </DashboardLayout>
  );
}
