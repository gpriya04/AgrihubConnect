import { useLocation } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import AdminOverview from './modules/AdminOverview';
import AdminHubs from './modules/AdminHubs';
import AdminUsers from './modules/AdminUsers';
import AdminAnalytics from './modules/AdminAnalytics';
import AdminSettings from './modules/AdminSettings';

export default function AdminDashboard() {
  const { pathname } = useLocation();

  const renderModule = () => {
    switch (pathname) {
      case '/admin/hubs': return <AdminHubs />;
      case '/admin/users': return <AdminUsers />;
      case '/admin/analytics': return <AdminAnalytics />;
      case '/admin/settings': return <AdminSettings />;
      default: return <AdminOverview />;
    }
  };

  return (
    <DashboardLayout>
      {renderModule()}
    </DashboardLayout>
  );
}
