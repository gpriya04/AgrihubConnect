import { useLocation } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import CoordOverview from './modules/CoordOverview';
import CoordFarmers from './modules/CoordFarmers';
import CoordInventory from './modules/CoordInventory';
import CoordOrders from './modules/CoordOrders';
import CoordRoutes from './modules/CoordRoutes';
import CoordForecasts from './modules/CoordForecasts';
import CoordAnalytics from './modules/CoordAnalytics';
import CoordBuyers from './modules/CoordBuyers';

export default function CoordinatorDashboard() {
  const { pathname } = useLocation();

  const renderModule = () => {
    switch (pathname) {
      case '/coordinator/farmers': return <CoordFarmers />;
      case '/coordinator/inventory': return <CoordInventory />;
      case '/coordinator/orders': return <CoordOrders />;
      case '/coordinator/routes': return <CoordRoutes />;
      case '/coordinator/forecasts': return <CoordForecasts />;
      case '/coordinator/analytics': return <CoordAnalytics />;
      case '/coordinator/buyers': return <CoordBuyers />;
      default: return <CoordOverview />;
    }
  };

  return (
    <DashboardLayout>
      {renderModule()}
    </DashboardLayout>
  );
}
